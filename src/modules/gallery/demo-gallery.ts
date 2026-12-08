import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';
import { getRestaurantGalleryFromConfig, getHomepageGalleryPreviewFromConfig } from './config-gallery';
import { DEMO_GALLERY_BY_SLUG } from './demo-gallery-legacy';
import type { GalleryEntry, RestaurantGalleryData } from './types';

/**
 * Gallery query layer.
 * Uses the new validated configuration system as primary source,
 * with fallback to legacy demo data for backward compatibility.
 */
export function getRestaurantGallery(slug: string): RestaurantGalleryData | null {
  const tenant = resolveTenantBySlug(slug);
  if (!tenant) {
    return null;
  }

  // Try new config system first
  const configGallery = getRestaurantGalleryFromConfig(slug);
  if (configGallery) {
    return configGallery;
  }

  // Fallback to legacy demo data
  return DEMO_GALLERY_BY_SLUG[tenant.slug] ?? null;
}

export function getHomepageGalleryPreview(slug: string): readonly GalleryEntry[] {
  // Try new config system first
  const configPreview = getHomepageGalleryPreviewFromConfig(slug);
  if (configPreview.length > 0) {
    return configPreview;
  }

  // Fallback to legacy demo data
  const gallery = getRestaurantGallery(slug);
  if (!gallery) {
    return [];
  }

  return gallery.entries
    .filter((entry) => entry.featuredOnHome)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}