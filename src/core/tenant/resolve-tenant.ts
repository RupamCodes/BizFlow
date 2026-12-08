/**
 * Tenant slug validation and tenant registry.
 * Uses the new configuration system from @/core/config/tenant-registry.
 * Database-backed tenant resolution will replace the static registry in Phase 05.
 */

import { listTenantSlugs, getTenantConfig } from '@/core/config/tenant-registry';
import type { RestaurantConfig } from '@/core/config/restaurant-config';

export interface TenantProfile {
  slug: string;
  name: string;
  tagline: string;
  city: string;
  neighborhood: string;
  currency: 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD';
  theme: 'fine-dining' | 'casual-dining' | 'cafe' | 'bakery' | 'bar' | 'food-truck' | 'catering' | 'cloud-kitchen' | 'other';
}

const TENANT_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidTenantSlug(slug: string): boolean {
  return slug.length >= 2 && slug.length <= 64 && TENANT_SLUG_PATTERN.test(slug);
}

export function getDefaultTenantSlug(): string {
  return process.env.NEXT_PUBLIC_DEFAULT_TENANT_SLUG || 'saffron-and-salt';
}

export function listDemoTenants(): readonly TenantProfile[] {
  const slugs = listTenantSlugs();
  return slugs.map(slug => {
    const config = getTenantConfig(slug);
    if (!config) {
      return {
        slug,
        name: slug,
        tagline: '',
        city: '',
        neighborhood: '',
        currency: 'INR' as const,
        theme: 'fine-dining' as const,
      };
    }
    return {
      slug: config.business.slug,
      name: config.business.name,
      tagline: config.business.tagline,
      city: config.business.address.city,
      neighborhood: config.business.address.line2 || config.business.address.city,
      currency: config.business.currency,
      theme: config.business.category,
    };
  });
}

export function resolveTenantBySlug(slug: string): TenantProfile | null {
  if (!isValidTenantSlug(slug)) {
    return null;
  }

  const config = getTenantConfig(slug);
  if (!config) {
    return null;
  }

  return {
    slug: config.business.slug,
    name: config.business.name,
    tagline: config.business.tagline,
    city: config.business.address.city,
    neighborhood: config.business.address.line2 || config.business.address.city,
    currency: config.business.currency,
    theme: config.business.category,
  };
}

/**
 * Get full restaurant configuration for a tenant slug
 */
export function getRestaurantConfig(slug: string): RestaurantConfig | null {
  return getTenantConfig(slug);
}

export type { RestaurantConfig };