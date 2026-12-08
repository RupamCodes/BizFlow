import { getRestaurantConfig } from '@/core/tenant/resolve-tenant';
import type { GalleryEntry, RestaurantGalleryData } from './types';
import type { MediaItem } from '@/modules/website/types';

/**
 * Extract gallery configuration from restaurant config
 * Note: The new config system stores gallery entries in SEO photography credits
 * For full gallery support, we'll need to extend the config schema in the future
 * For now, this provides a bridge for the test tenant
 */
function extractGalleryFromConfig(config: ReturnType<typeof getRestaurantConfig>): RestaurantGalleryData | null {
  if (!config || !config.seo.photographyCredits.length) {
    return null;
  }

  const { seo, business } = config;
  const entries: GalleryEntry[] = [];

  // Build gallery entries from photography credits
  // This is a temporary bridge - full gallery config will be added in Phase 05
  for (const credit of seo.photographyCredits) {
    for (let i = 0; i < credit.images.length; i++) {
      const imageSrc = credit.images[i];
      if (!imageSrc) continue;
      // Try to infer dimensions from known images or use defaults
      const entry: GalleryEntry = {
        id: `gal-${business.slug}-${credit.author.toLowerCase().replace(/\s+/g, '-')}-${i}`,
        businessSlug: business.slug,
        category: 'interiors' as any,
        title: `${credit.author} - Image ${i + 1}`,
        caption: `Photo by ${credit.author} under ${credit.licenseName}`,
        aspect: '4/3',
        spanHint: 'standard',
        featuredOnHome: i < 3, // First 3 featured on home
        displayOrder: i + 1,
        image: {
          src: imageSrc,
          alt: `${credit.author} - ${imageSrc}`,
          width: 1600,
          height: 1200,
          caption: `Photo by ${credit.author} under ${credit.licenseName}`,
        },
        attribution: {
          author: credit.author,
          licenseName: credit.licenseName,
          licenseUrl: credit.licenseUrl,
          sourceUrl: credit.sourceUrl,
          modificationNote: credit.modificationNote || 'Delivered via Next.js Image Optimization.',
        },
      };
      entries.push(entry);
    }
  }

  if (entries.length === 0) {
    return null;
  }

  return {
    businessSlug: business.slug,
    eyebrow: seo.pageTitle || 'Visual Journal',
    title: seo.ogTitle || 'Gallery',
    description: seo.ogDescription || 'Photos from our space and kitchen.',
    entries,
  };
}

/**
 * Get restaurant gallery data from new config system
 */
export function getRestaurantGalleryFromConfig(slug: string): RestaurantGalleryData | null {
  const config = getRestaurantConfig(slug);
  return extractGalleryFromConfig(config);
}

/**
 * Get homepage gallery preview from new config system
 */
export function getHomepageGalleryPreviewFromConfig(slug: string): readonly GalleryEntry[] {
  const gallery = getRestaurantGalleryFromConfig(slug);
  if (!gallery) {
    return [];
  }

  return gallery.entries
    .filter((entry) => entry.featuredOnHome)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}