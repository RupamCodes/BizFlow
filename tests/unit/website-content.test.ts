import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { formatInrFromPaise } from '@/lib/currency';
import {
  getHomepageGalleryPreview,
  getRestaurantGallery,
} from '@/modules/gallery/demo-gallery';
import { getFeaturedMenuSections } from '@/modules/menu/queries';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

describe('restaurant site, gallery, and featured menu integration', () => {
  it('resolves structured demonstration content for saffron-and-salt', () => {
    const content = getRestaurantSiteContent('saffron-and-salt');
    expect(content).not.toBeNull();
    expect(content?.identity.name).toBe('Saffron & Salt');
    expect(content?.identity.isDemo).toBe(true);
    expect(content?.visitAndReserve.contact.email).toMatch(/\.example$/);
    expect(content?.navigation.some((n) => n.href === '/s/saffron-and-salt/menu')).toBe(
      true
    );
    expect(
      content?.navigation.some((n) => n.href === '/s/saffron-and-salt/reservations')
    ).toBe(true);
    expect(
      content?.navigation.some((n) => n.href === '/s/saffron-and-salt/gallery')
    ).toBe(true);
    expect(
      content?.navigation.some((n) => n.href === '/s/saffron-and-salt/contact')
    ).toBe(true);
    expect(content?.hero.primaryCtaHref).toBe('/s/saffron-and-salt/reservations');
    expect(content?.visitAndReserve.reservationCtaHref).toBe(
      '/s/saffron-and-salt/reservations'
    );
    expect(content?.visitAndReserve.enquiryCtaHref).toBe(
      '/s/saffron-and-salt/contact?category=private-dining'
    );
  });

  it('returns null for unknown or malformed tenant slugs across website and gallery', () => {
    expect(getRestaurantSiteContent('unknown-restaurant')).toBeNull();
    expect(getRestaurantSiteContent('INVALID_SLUG')).toBeNull();
    expect(getRestaurantGallery('unknown-restaurant')).toBeNull();
    expect(getRestaurantGallery('INVALID_SLUG')).toBeNull();
    expect(getHomepageGalleryPreview('unknown-restaurant')).toEqual([]);
  });

  it('verifies every local gallery and website image file exists on disk', () => {
    const content = getRestaurantSiteContent('saffron-and-salt');
    const gallery = getRestaurantGallery('saffron-and-salt');
    const featured = getFeaturedMenuSections('saffron-and-salt');

    expect(content).not.toBeNull();
    expect(gallery).not.toBeNull();
    expect(featured).not.toBeNull();
    if (!content || !gallery || !featured) return;

    const allMediaSrcs = [
      content.hero.image.src,
      content.story.image.src,
      content.diningExperience.spaces[0].image.src,
      content.diningExperience.spaces[1].image.src,
      ...gallery.entries.map((e) => e.image.src),
      ...featured.photographed
        .map((d) => d.image?.src)
        .filter((s): s is string => Boolean(s)),
    ];

    for (const src of allMediaSrcs) {
      expect(src.startsWith('/images/tenants/saffron-and-salt/')).toBe(true);
      const localPath = resolve(import.meta.dirname, '../../public', src.slice(1));
      expect(existsSync(localPath)).toBe(true);
    }

    expect(featured.photographed.length).toBe(3);
    expect(featured.printList.length).toBe(4);
    for (const dish of [...featured.photographed, ...featured.printList]) {
      expect(formatInrFromPaise(dish.pricePaise)).toMatch(/^₹/);
    }
  });
});
