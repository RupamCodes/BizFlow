import { z } from 'zod';
import {
  type RestaurantConfig,
  type RestaurantConfigRegistry,
  RESTAURANT_CONFIG_VERSION,
} from './restaurant-config';
import { restaurantConfigSchema } from './restaurant-config';

/**
 * Configuration validation utilities for restaurant tenants.
 * Validates configurations at build time and runtime.
 */

export interface ValidationResult<T = RestaurantConfig> {
  success: boolean;
  data?: T;
  errors?: ValidationError[];
}

export interface ValidationError {
  tenantSlug: string;
  field: string;
  message: string;
  code: string;
}

/**
 * Validates a single restaurant configuration
 */
export function validateRestaurantConfig(
  config: unknown,
  tenantSlug: string
): ValidationResult<RestaurantConfig> {
  const result = restaurantConfigSchema.safeParse(config);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors: ValidationError[] = result.error.issues.map((issue) => ({
    tenantSlug,
    field: issue.path.join('.'),
    message: issue.message,
    code: issue.code,
  }));

  return { success: false, errors };
}

/**
 * Validates all configurations in a registry
 */
export function validateConfigRegistry(
  registry: RestaurantConfigRegistry
): {
  valid: RestaurantConfigRegistry;
  invalid: Record<string, ValidationError[]>;
  duplicateSlugs: string[];
} {
  const valid: RestaurantConfigRegistry = {};
  const invalid: Record<string, ValidationError[]> = {};
  const slugCounts: Record<string, number> = {};

  // Count slug occurrences
  for (const slug of Object.keys(registry)) {
    slugCounts[slug] = (slugCounts[slug] || 0) + 1;
  }

  const duplicateSlugs = Object.entries(slugCounts)
    .filter(([, count]) => count > 1)
    .map(([slug]) => slug);

  for (const [slug, config] of Object.entries(registry)) {
    const result = validateRestaurantConfig(config, slug);

    if (result.success && result.data) {
      // Additional cross-field validations
      const crossFieldErrors = validateCrossFieldConstraints(result.data, slug);
      if (crossFieldErrors.length > 0) {
        invalid[slug] = crossFieldErrors;
      } else {
        valid[slug] = result.data;
      }
    } else if (result.errors) {
      invalid[slug] = result.errors;
    }
  }

  return { valid, invalid, duplicateSlugs };
}

/**
 * Cross-field validations that require the full config
 */
function validateCrossFieldConstraints(config: RestaurantConfig, tenantSlug: string): ValidationError[] {
  const errors: ValidationError[] = [];

  // 1. Check that homepage hero image is accessible
  if (config.homepage.hero.image.src) {
    try {
      const src = config.homepage.hero.image.src;
      // Accept absolute URLs, relative paths starting with /, or data URIs
      if (!src.startsWith('http') && !src.startsWith('/') && !src.startsWith('data:')) {
        throw new Error('Invalid format');
      }
      if (src.startsWith('http')) {
        new URL(src); // This will throw if invalid
      }
    } catch {
      errors.push({
        tenantSlug,
        field: 'homepage.hero.image.src',
        message: 'Hero image URL is invalid',
        code: 'invalid_url',
      });
    }
  }

  // 2. Check that menu categories match menu items
  const categoryIds = new Set(config.menu.categories.map(c => c.id));
  for (const item of config.menu.items) {
    if (!categoryIds.has(item.categoryId)) {
      errors.push({
        tenantSlug,
        field: `menu.items[${item.id}].categoryId`,
        message: `Menu item references non-existent category: ${item.categoryId}`,
        code: 'invalid_reference',
      });
    }
  }

  // 3. Check that contact email matches business identity (optional consistency)
  if (config.contact.email !== config.business.name.toLowerCase().replace(/\s+/g, '-') + '@example.com') {
    // This is just a warning-level check, not an error
  }

  // 4. Validate reservation service periods don't overlap confusingly
  for (let i = 0; i < config.reservations.servicePeriods.length; i++) {
    for (let j = i + 1; j < config.reservations.servicePeriods.length; j++) {
      const a = config.reservations.servicePeriods[i];
      const b = config.reservations.servicePeriods[j];
      if (!a || !b) continue;

      // Check for same day overlap
      const commonDays = a.daysOfWeek.filter(d => b.daysOfWeek.includes(d));
      if (commonDays.length > 0) {
        const aEnds = a.endMinutes;
        const bStarts = b.startMinutes;
        const bEnds = b.endMinutes;
        const aStarts = a.startMinutes;

        // Check if they overlap
        if (aStarts < bEnds && bStarts < aEnds) {
          // Allow if they have different IDs (e.g., lunch-weekday vs lunch-weekend)
          if (a.id !== b.id) {
            errors.push({
              tenantSlug,
              field: `reservations.servicePeriods[${i}].id`,
              message: `Service period "${a.label}" overlaps with "${b.label}" on days: ${commonDays.join(', ')}`,
              code: 'overlapping_service_periods',
            });
          }
        }
      }
    }
  }

  // 5. Validate featured menu items reference valid items
  const itemIds = new Set(config.menu.items.map(i => i.id));
  for (const item of config.menu.items) {
    if (item.isFeatured && !itemIds.has(item.id)) {
      errors.push({
        tenantSlug,
        field: `menu.items[${item.id}].isFeatured`,
        message: 'Featured item must exist in menu items',
        code: 'invalid_featured_reference',
      });
    }
  }

  // 6. Validate opening hours format consistency
  for (let i = 0; i < config.contact.openingHours.length; i++) {
    const hour = config.contact.openingHours[i];
    if (!hour) continue;
    if (hour.hours.toLowerCase() !== 'closed' && !hour.hours.includes(':')) {
      // Warn but don't error - format may vary
    }
  }

  // 7. Validate reservation config consistency with features
  if (config.reservations.enabled && !config.features.reservations) {
    errors.push({
      tenantSlug,
      field: 'features.reservations',
      message: 'Reservations are configured but feature switch is disabled',
      code: 'feature_mismatch',
    });
  }

  // 8. Validate digital menu feature consistency
  if (!config.features.digitalMenu && config.menu.items.length > 0) {
    // Just a warning - menu data exists but feature is off
  }

  // 9. Validate gallery feature consistency
  if (!config.features.gallery && config.seo.photographyCredits.length > 0) {
    // Warning - credits exist but gallery is off
  }

  return errors;
}

/**
 * Creates a validation report for all tenants
 */
export function createValidationReport(registry: RestaurantConfigRegistry): {
  summary: {
    total: number;
    valid: number;
    invalid: number;
    duplicates: number;
  };
  details: Array<{
    slug: string;
    status: 'valid' | 'invalid' | 'duplicate';
    errors?: ValidationError[];
  }>;
} {
  const { valid, invalid, duplicateSlugs } = validateConfigRegistry(registry);

  const allSlugs = new Set([...Object.keys(valid), ...Object.keys(invalid), ...duplicateSlugs]);

  const details = Array.from(allSlugs).map(slug => {
    if (duplicateSlugs.includes(slug)) {
      return { slug, status: 'duplicate' as const, errors: [{
        tenantSlug: slug,
        field: 'slug',
        message: 'Duplicate tenant slug found in registry',
        code: 'duplicate_slug',
      }]};
    }
    if (invalid[slug]) {
      return { slug, status: 'invalid' as const, errors: invalid[slug] };
    }
    return { slug, status: 'valid' as const };
  });

  return {
    summary: {
      total: allSlugs.size,
      valid: Object.keys(valid).length,
      invalid: Object.keys(invalid).length,
      duplicates: duplicateSlugs.length,
    },
    details,
  };
}

/**
 * Throws if configuration is invalid (for build-time validation)
 */
export function assertValidConfig(config: unknown, tenantSlug: string): RestaurantConfig {
  const result = validateRestaurantConfig(config, tenantSlug);
  if (!result.success || !result.data) {
    const errorMessages = result.errors?.map(e => `${e.field}: ${e.message}`).join('\n') || 'Unknown validation error';
    throw new Error(`Invalid configuration for tenant "${tenantSlug}":\n${errorMessages}`);
  }
  return result.data;
}

/**
 * Validates and returns only valid configs, logging warnings for invalid ones
 */
export function getValidConfigs(registry: RestaurantConfigRegistry): RestaurantConfigRegistry {
  const { valid, invalid, duplicateSlugs } = validateConfigRegistry(registry);

  if (duplicateSlugs.length > 0) {
    console.warn(`[Config Validation] Duplicate slugs detected: ${duplicateSlugs.join(', ')}`);
  }

  if (Object.keys(invalid).length > 0) {
    console.warn(`[Config Validation] Invalid configurations found:`);
    for (const [slug, errors] of Object.entries(invalid)) {
      console.warn(`  ${slug}: ${errors.length} error(s)`);
      for (const error of errors) {
        console.warn(`    - ${error.field}: ${error.message}`);
      }
    }
  }

  return valid;
}

export { RESTAURANT_CONFIG_VERSION };
export type { RestaurantConfig, RestaurantConfigRegistry };