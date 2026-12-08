import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';
import type { GalleryEntry, RestaurantGalleryData } from './types';

const SLUG = 'saffron-and-salt';

const SAFFRON_GALLERY_ENTRIES: readonly GalleryEntry[] = [
  {
    id: 'gal-pavilion-twilight',
    businessSlug: SLUG,
    category: 'interiors',
    title: 'Twilight Pavilion Threshold',
    caption:
      'Open timber shutters and warm lantern glow welcoming evening guests over stone.',
    aspect: '3/2',
    spanHint: 'wide',
    featuredOnHome: false,
    displayOrder: 1,
    image: {
      src: '/images/tenants/saffron-and-salt/hero-pavilion-twilight.jpg',
      alt: 'Twilight view into a symmetrical lime-plaster and timber pavilion with glowing amber doors and stone floor reflections',
      width: 1600,
      height: 1010,
    },
    attribution: {
      author: 'Basile Morin',
      licenseName: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File%3AEntrance_lobby_of_Amantaka_luxury_Resort_%26_Hotel_at_blue_hour_in_Luang_Prabang_Laos.jpg',
      modificationNote: 'Resized and delivered cleanly via Next.js Image Optimization.',
    },
  },
  {
    id: 'gal-veranda-dining',
    businessSlug: SLUG,
    category: 'interiors',
    title: 'Morning Veranda Colonnade',
    caption:
      'Vaulted dark rafters, limestone tables, and brushed copper lamps along the garden walk.',
    aspect: '4/3',
    spanHint: 'standard',
    featuredOnHome: false,
    displayOrder: 2,
    image: {
      src: '/images/tenants/saffron-and-salt/interior-veranda-dining.jpg',
      alt: 'Sunlit veranda dining colonnade with dark vaulted timber rafters, tall French doors, copper table lamps, and stone floor',
      width: 1600,
      height: 1224,
    },
    attribution: {
      author: 'Basile Morin',
      licenseName: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File%3ARow_of_round_tables_and_doors_in_restaurant_of_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg',
      modificationNote: 'Resized and delivered cleanly via Next.js Image Optimization.',
    },
  },
  {
    id: 'gal-coastal-catch',
    businessSlug: SLUG,
    category: 'culinary',
    title: 'Kundapura Curry-Leaf Catch',
    caption:
      'Crisp-skin seared sea bass nestled with coastal prawns in smoked tamarind and spice reduction.',
    aspect: '3/4',
    spanHint: 'standard',
    featuredOnHome: false,
    displayOrder: 3,
    image: {
      src: '/images/tenants/saffron-and-salt/dish-coastal-catch.jpg',
      alt: 'Crisp dark-skin seared sea bass fillet with coastal prawns and chopped herbs in a warm reduction inside a minimalist porcelain coupe bowl',
      width: 900,
      height: 1600,
    },
    attribution: {
      author: 'Swetha B Chandran',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      sourceUrl: 'https://wordpress.org/photos/photo/6176ac74e1/',
      modificationNote: 'Resized for web delivery via Next.js Image Optimization.',
    },
  },
  {
    id: 'gal-tasting-bowls',
    businessSlug: SLUG,
    category: 'culinary',
    title: 'Stoneware Small Plates',
    caption:
      'Paired matte basalt and speckled ceramic bowls finished with micro-basil, crisp seeds, and spice crumb.',
    aspect: '4/3',
    spanHint: 'wide',
    featuredOnHome: true,
    displayOrder: 4,
    image: {
      src: '/images/tenants/saffron-and-salt/dish-tasting-bowls.jpg',
      alt: 'Two fine-dining ceramic stoneware tasting bowls garnished with micro-herbs and spice crumble on a honed dark slate table',
      width: 1600,
      height: 1204,
    },
    attribution: {
      author: 'keilynzamora',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      sourceUrl: 'https://wordpress.org/photos/photo/3116b0d97c/',
      modificationNote: 'Resized for web delivery via Next.js Image Optimization.',
    },
  },
  {
    id: 'gal-mylari-dosa',
    businessSlug: SLUG,
    category: 'culinary',
    title: 'Mylari Griddle Dosa',
    caption:
      'Cultured white butter melting across crisp fermented batter on banana leaf beside fresh coconut chutney.',
    aspect: '3/4',
    spanHint: 'standard',
    featuredOnHome: false,
    displayOrder: 5,
    image: {
      src: '/images/tenants/saffron-and-salt/dish-mylari-dosa.jpg',
      alt: 'Golden crisp folded Mylari dosa topped with melting white butter beside fresh coconut chutney on a banana leaf',
      width: 1280,
      height: 1707,
    },
    attribution: {
      author: 'Ganesh Mohan T',
      licenseName: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mylari_dosa_01.jpg',
      modificationNote: 'Resized and cropped via Next.js responsive delivery.',
    },
  },
  {
    id: 'gal-espresso-timber',
    businessSlug: SLUG,
    category: 'coffee-bar',
    title: 'Chikmagalur Espresso Study',
    caption:
      'Washed single-estate arabica crowned with hazel crema inside a heavy porcelain demitasse.',
    aspect: '4/3',
    spanHint: 'standard',
    featuredOnHome: false,
    displayOrder: 6,
    image: {
      src: '/images/tenants/saffron-and-salt/coffee-espresso-timber.jpg',
      alt: 'Freshly extracted golden espresso crema in a minimalist white porcelain demitasse cup resting on warm timber grain',
      width: 1600,
      height: 1200,
    },
    attribution: {
      author: 'Ludwig You',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      sourceUrl: 'https://wordpress.org/photos/photo/279694bfaa/',
      modificationNote: 'Resized for web delivery via Next.js Image Optimization.',
    },
  },
  {
    id: 'gal-spice-mortar',
    businessSlug: SLUG,
    category: 'craft',
    title: 'Morning Spice Mortar',
    caption:
      'Fresh red chillies, curry leaves, cumin seeds, and garlic crushed by hand on black granite before service.',
    aspect: '3/4',
    spanHint: 'standard',
    featuredOnHome: false,
    displayOrder: 7,
    image: {
      src: '/images/tenants/saffron-and-salt/story-spice-mortar.jpg',
      alt: 'Marble mortar and pestle with fresh red chillies, curry leaves, garlic cloves, and cumin seeds on black granite',
      width: 1593,
      height: 2048,
    },
    attribution: {
      author: 'Rama Khandkar',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      sourceUrl: 'https://wordpress.org/photos/photo/81162cd655/',
      modificationNote: 'Resized for web delivery via Next.js Image Optimization.',
    },
  },
  {
    id: 'gal-prep-citrus',
    businessSlug: SLUG,
    category: 'craft',
    title: 'Pressed Citrus & Shrub Prep',
    caption:
      'Fresh lime juice pressed to order for smoked kokum tonics and zero-proof botanical infusions.',
    aspect: '3/4',
    spanHint: 'standard',
    featuredOnHome: true,
    displayOrder: 8,
    image: {
      src: '/images/tenants/saffron-and-salt/prep-citrus-bar.jpg',
      alt: 'Close-up of bartender hands pressing fresh citrus juice through a heavy hand press into a metal tin',
      width: 1066,
      height: 1600,
    },
    attribution: {
      author: 'Guste Cibulskyte',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      sourceUrl: 'https://wordpress.org/photos/photo/486a216f78/',
      modificationNote: 'Resized for web delivery via Next.js Image Optimization.',
    },
  },
  {
    id: 'gal-private-salon',
    businessSlug: SLUG,
    category: 'interiors',
    title: 'The Evening Dining Salon',
    caption:
      'Warm cane loungers, beeswax table candles, and tall teak vitrines overlooking the central arched dining hall.',
    aspect: '3/2',
    spanHint: 'wide',
    featuredOnHome: false,
    displayOrder: 9,
    image: {
      src: '/images/tenants/saffron-and-salt/private-dining-salon.jpg',
      alt: 'Warmly lit architectural dining salon at dusk with candle lanterns, cane seating, and tall arched passage into the main room',
      width: 1600,
      height: 1066,
    },
    attribution: {
      author: 'Basile Morin',
      licenseName: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File%3AReception_lounge_at_Amantaka_luxury_Resort_%26_Hotel_at_blue_hour_in_Luang_Prabang_Laos.jpg',
      modificationNote: 'Resized and delivered cleanly via Next.js Image Optimization.',
    },
  },
  {
    id: 'gal-sculpted-dessert',
    businessSlug: SLUG,
    category: 'culinary',
    title: 'Sculpted Cacao & Spice Dessert',
    caption:
      'Caramelized cocoa and jaggery composition served within a hooded stoneware bowl over wild moss.',
    aspect: '4/3',
    spanHint: 'wide',
    featuredOnHome: true,
    displayOrder: 10,
    image: {
      src: '/images/tenants/saffron-and-salt/dish-sculpted-dessert.jpg',
      alt: 'Sculptural matte porcelain dessert bowl containing dark cacao, toasted crumble, and edible flowers set over moss and dark walnut timber',
      width: 1600,
      height: 1537,
    },
    attribution: {
      author: 'keilynzamora',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      sourceUrl: 'https://wordpress.org/photos/photo/5436b0d820/',
      modificationNote: 'Resized for web delivery via Next.js Image Optimization.',
    },
  },
];

const DEMO_GALLERY_BY_SLUG: Readonly<Record<string, RestaurantGalleryData>> = {
  [SLUG]: {
    businessSlug: SLUG,
    eyebrow: 'Visual Monograph',
    title: 'Architecture, Plate & Ritual',
    description:
      'Daylight colonnades, dark stoneware platings, and evening candlelit moments across Saffron & Salt.',
    entries: SAFFRON_GALLERY_ENTRIES,
  },
};

export function getRestaurantGallery(slug: string): RestaurantGalleryData | null {
  const tenant = resolveTenantBySlug(slug);
  if (!tenant) {
    return null;
  }

  return DEMO_GALLERY_BY_SLUG[tenant.slug] ?? null;
}

export function getHomepageGalleryPreview(slug: string): readonly GalleryEntry[] {
  const gallery = getRestaurantGallery(slug);
  if (!gallery) {
    return [];
  }

  return gallery.entries
    .filter((entry) => entry.featuredOnHome)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}
