import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';
import type { GalleryEntry, RestaurantGalleryData } from './types';

const SLUG = 'saffron-and-salt';

const SAFFRON_GALLERY_ENTRIES: readonly GalleryEntry[] = [
  {
    id: 'gal-dining-room',
    businessSlug: SLUG,
    category: 'interiors',
    title: 'Main Dining Room',
    caption:
      'Crisp table linens, woven rattan seating, and tall arched timber doors opening onto natural afternoon light.',
    aspect: '3/2',
    spanHint: 'wide',
    featuredOnHome: false,
    displayOrder: 1,
    image: {
      src: '/images/tenants/saffron-and-salt/hero-dining-room.jpg',
      alt: 'Sunlit dining room with crisp white table linens, woven cane armchairs, and tall arched timber doors',
      width: 1280,
      height: 853,
    },
    attribution: {
      author: 'Basile Morin',
      licenseName: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Restaurant_room_of_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg',
      modificationNote: 'Resized and cropped cleanly via Next.js responsive delivery.',
    },
  },
  {
    id: 'gal-spice-mortar',
    businessSlug: SLUG,
    category: 'craft',
    title: 'Morning Spice Mortar',
    caption:
      'Fresh red chillies, curry leaves, cumin seeds, and whole garlic crushed by hand on black granite before service.',
    aspect: '3/4',
    spanHint: 'standard',
    featuredOnHome: true,
    displayOrder: 2,
    image: {
      src: '/images/tenants/saffron-and-salt/story-spice-mortar.jpg',
      alt: 'Marble mortar and pestle with fresh red chillies, curry leaves, garlic cloves, cumin seeds, and a carved wooden spoon on dark stone',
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
    id: 'gal-courtyard-evening',
    businessSlug: SLUG,
    category: 'interiors',
    title: 'Evening Courtyard Seating',
    caption:
      'Patterned stone floors, warm table lamps, and tall glass framing the courtyard trees during dinner service.',
    aspect: '3/2',
    spanHint: 'wide',
    featuredOnHome: false,
    displayOrder: 3,
    image: {
      src: '/images/tenants/saffron-and-salt/experience-courtyard.jpg',
      alt: 'Warmly lit restaurant interior with patterned tile floors, timber tables, table lamps, and tall glass windows facing a leafy courtyard',
      width: 1280,
      height: 852,
    },
    attribution: {
      author: 'PattayaPatrol',
      licenseName: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:DZ6_0547_A_cozy_stylish_restaurant_interior_with_patterned_tile_floors_warm_ambient_lighting_and_large_glass_windows_revealing_a_leafy_courtyard_-_diners_enjoy_a_relaxed_meal_in_an_intimate_artfully_designed_space.jpg',
      modificationNote: 'Resized and cropped via Next.js responsive delivery.',
    },
  },
  {
    id: 'gal-espresso-calibration',
    businessSlug: SLUG,
    category: 'coffee-bar',
    title: 'Morning Espresso Calibration',
    caption:
      'Single-estate Chikmagalur arabica pulled at nine bars into warm stoneware at the morning counter.',
    aspect: '3/2',
    spanHint: 'wide',
    featuredOnHome: true,
    displayOrder: 4,
    image: {
      src: '/images/tenants/saffron-and-salt/gallery-espresso.jpg',
      alt: 'Close-up espresso extraction pouring into a dark stoneware cup at the coffee bar',
      width: 1280,
      height: 853,
    },
    attribution: {
      author: 'Mostafameraji',
      licenseName: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Coffeehouse,_coffee_shop,_or_caf%C3%A9,_IRAN,_Mashhad_15.jpg',
      modificationNote: 'Resized and cropped via Next.js responsive delivery.',
    },
  },
  {
    id: 'gal-filter-kaapi',
    businessSlug: SLUG,
    category: 'coffee-bar',
    title: 'Brass & Steel Filter Kaapi',
    caption:
      'Slow-dripped Karnataka coffee pulled to a dense foam in gleaming stainless tumblers.',
    aspect: '3/4',
    spanHint: 'standard',
    featuredOnHome: true,
    displayOrder: 5,
    image: {
      src: '/images/tenants/saffron-and-salt/filter-kaapi.jpg',
      alt: 'Row of foaming South Indian filter coffee served in gleaming stainless steel tumblers on a tray',
      width: 1280,
      height: 1678,
    },
    attribution: {
      author: 'Charles Haynes',
      licenseName: 'CC BY-SA 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Foaming_filter_coffee.jpg',
      modificationNote: 'Resized and cropped via Next.js responsive delivery.',
    },
  },
  {
    id: 'gal-coastal-fish',
    businessSlug: SLUG,
    category: 'culinary',
    title: 'Kundapura Curry-Leaf Catch',
    caption:
      'Pan-seared coastal fish finished with blistered curry leaves, coriander seed, and freshly cracked Tellicherry pepper.',
    aspect: '4/3',
    spanHint: 'standard',
    featuredOnHome: false,
    displayOrder: 6,
    image: {
      src: '/images/tenants/saffron-and-salt/dish-coastal-fish.jpg',
      alt: 'Pan-seared whole coastal fish finished with crispy dark-green curry leaves and roasted spices on a ceramic plate',
      width: 2048,
      height: 1462,
    },
    attribution: {
      author: 'Ajith R N',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      sourceUrl: 'https://wordpress.org/photos/photo/7596533cc7/',
      modificationNote: 'Resized for web delivery via Next.js Image Optimization.',
    },
  },
  {
    id: 'gal-mylari-dosa',
    businessSlug: SLUG,
    category: 'culinary',
    title: 'Mylari Griddle Dosa',
    caption:
      'Cultured white butter melting across crisp fermented batter on banana leaf with freshly ground coconut chutney.',
    aspect: '3/4',
    spanHint: 'standard',
    featuredOnHome: false,
    displayOrder: 7,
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
    id: 'gal-coffee-pour',
    businessSlug: SLUG,
    category: 'coffee-bar',
    title: 'Textured Crema Pour',
    caption:
      'Steamed farm milk folded smoothly into dark-roast espresso at the black granite counter.',
    aspect: '4/3',
    spanHint: 'standard',
    featuredOnHome: false,
    displayOrder: 8,
    image: {
      src: '/images/tenants/saffron-and-salt/coffee-pour.jpg',
      alt: 'Barista pouring textured steamed coffee crema from a stainless pitcher into a dark ceramic cup on a black counter',
      width: 1280,
      height: 853,
    },
    attribution: {
      author: 'Mostafameraji',
      licenseName: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Coffeehouse,_coffee_shop,_or_caf%C3%A9,_IRAN,_Mashhad_06.jpg',
      modificationNote: 'Resized and cropped via Next.js responsive delivery.',
    },
  },
  {
    id: 'gal-dried-chillies',
    businessSlug: SLUG,
    category: 'craft',
    title: 'Sun-Dried Coastal Chillies',
    caption:
      'Whole sun-dried chillies stored in breathable jute before gentle dry-roasting for evening spice pastes.',
    aspect: '3/4',
    spanHint: 'standard',
    featuredOnHome: false,
    displayOrder: 9,
    image: {
      src: '/images/tenants/saffron-and-salt/craft-chillies.jpg',
      alt: 'Whole sun-dried red chillies spilling from a rustic woven jute sack',
      width: 1536,
      height: 2048,
    },
    attribution: {
      author: 'Bigul Malayi',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      sourceUrl: 'https://wordpress.org/photos/photo/53369b2979/',
      modificationNote: 'Resized for web delivery via Next.js Image Optimization.',
    },
  },
  {
    id: 'gal-saffron-kulhad',
    businessSlug: SLUG,
    category: 'craft',
    title: 'Saffron Decoction in Earthen Kulhad',
    caption:
      'Whole saffron filaments blooming across warm milk and cardamom decoction inside hand-fired clay.',
    aspect: '3/4',
    spanHint: 'standard',
    featuredOnHome: true,
    displayOrder: 10,
    image: {
      src: '/images/tenants/saffron-and-salt/saffron-kulhad.jpg',
      alt: 'Saffron threads steeping in steaming spiced milk inside a hand-thrown terracotta clay kulhad cup',
      width: 1350,
      height: 1800,
    },
    attribution: {
      author: 'Bigul Malayi',
      licenseName: 'CC0 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      sourceUrl: 'https://wordpress.org/photos/photo/77667be1df/',
      modificationNote:
        'Resized locally for web delivery with sips and Next.js Image Optimization.',
    },
  },
];

const DEMO_GALLERY_BY_SLUG: Readonly<Record<string, RestaurantGalleryData>> = {
  [SLUG]: {
    businessSlug: SLUG,
    eyebrow: 'Visual Journal',
    title: 'Atmosphere, Hearth & Coffee Counter',
    description:
      'A closer look at the spaces, hand-ground spice craft, coastal plates, and specialty coffee pours that shape a day at Saffron & Salt.',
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
