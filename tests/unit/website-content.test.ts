import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { formatInrFromPaise } from '@/lib/currency';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

describe('restaurant site content model', () => {
  it('resolves structured demonstration content for saffron-and-salt', () => {
    const content = getRestaurantSiteContent('saffron-and-salt');
    expect(content).not.toBeNull();
    expect(content?.identity.name).toBe('Saffron & Salt');
    expect(content?.identity.isDemo).toBe(true);
    expect(content?.navigation.length).toBeGreaterThanOrEqual(5);
    expect(content?.visibility.hero).toBe(true);
  });

  it('returns null for unknown or malformed tenant slugs', () => {
    expect(getRestaurantSiteContent('unknown-restaurant')).toBeNull();
    expect(getRestaurantSiteContent('INVALID_SLUG')).toBeNull();
  });

  it('references existing local media files and valid INR prices', () => {
    const content = getRestaurantSiteContent('saffron-and-salt');
    expect(content).not.toBeNull();
    if (!content) return;

    const mediaPaths = [
      content.hero.image.src,
      content.story.image.src,
      content.diningExperience.spaces[0].image.src,
      content.diningExperience.spaces[1].image.src,
      ...content.signatureDishes.photographed
        .map((d) => d.image?.src)
        .filter((s): s is string => Boolean(s)),
      ...content.galleryPreview.images.map((img) => img.src),
    ];

    for (const src of mediaPaths) {
      expect(src.startsWith('/images/tenants/saffron-and-salt/')).toBe(true);
      const localPath = resolve(import.meta.dirname, '../../public', src.slice(1));
      expect(existsSync(localPath)).toBe(true);
    }

    const allDishes = [
      ...content.signatureDishes.photographed,
      ...content.signatureDishes.printList,
    ];
    for (const dish of allDishes) {
      expect(dish.pricePaise).toBeGreaterThan(0);
      expect(formatInrFromPaise(dish.pricePaise)).toMatch(/^₹/);
    }
  });
});
