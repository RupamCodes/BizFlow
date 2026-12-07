import type { MediaItem } from '@/modules/website/types';

export interface AllowedMenuImageAsset {
  id: string;
  label: string;
  image: MediaItem;
}

const SLUG = 'saffron-and-salt';

/**
 * Curated allowlist of verified, openly licensed local assets available for
 * Saffron & Salt demonstration menu items (no unverified external image URLs).
 */
export const ALLOWED_MENU_IMAGES_BY_SLUG: Readonly<
  Record<string, readonly AllowedMenuImageAsset[]>
> = {
  [SLUG]: [
    {
      id: 'img-mylari-dosa',
      label: 'Mylari Butter Dosa (Banana Leaf)',
      image: {
        src: '/images/tenants/saffron-and-salt/dish-mylari-dosa.jpg',
        alt: 'Golden crisp folded Mylari dosa topped with melting white butter beside fresh coconut chutney on a banana leaf',
        width: 1280,
        height: 1707,
      },
    },
    {
      id: 'img-coastal-fish',
      label: 'Pan-Seared Coastal Fish',
      image: {
        src: '/images/tenants/saffron-and-salt/dish-coastal-fish.jpg',
        alt: 'Pan-seared whole coastal fish finished with crispy dark-green curry leaves and roasted spices on a ceramic plate',
        width: 2048,
        height: 1462,
      },
    },
    {
      id: 'img-filter-kaapi',
      label: 'Brass & Steel Filter Kaapi',
      image: {
        src: '/images/tenants/saffron-and-salt/filter-kaapi.jpg',
        alt: 'Row of foaming South Indian filter coffee served in gleaming stainless steel tumblers on a tray',
        width: 1280,
        height: 1678,
      },
    },
    {
      id: 'img-espresso',
      label: 'Espresso Extraction',
      image: {
        src: '/images/tenants/saffron-and-salt/gallery-espresso.jpg',
        alt: 'Close-up espresso extraction pouring into a dark stoneware cup at the coffee bar',
        width: 1280,
        height: 853,
      },
    },
    {
      id: 'img-coffee-pour',
      label: 'Textured Crema Pour',
      image: {
        src: '/images/tenants/saffron-and-salt/coffee-pour.jpg',
        alt: 'Barista pouring textured steamed coffee crema from a stainless pitcher into a dark ceramic cup',
        width: 1280,
        height: 853,
      },
    },
    {
      id: 'img-saffron-kulhad',
      label: 'Saffron Decoction in Kulhad',
      image: {
        src: '/images/tenants/saffron-and-salt/saffron-kulhad.jpg',
        alt: 'Saffron threads steeping inside a hand-thrown terracotta clay cup',
        width: 1350,
        height: 1800,
      },
    },
    {
      id: 'img-spice-mortar',
      label: 'Hand-Ground Spice Mortar',
      image: {
        src: '/images/tenants/saffron-and-salt/story-spice-mortar.jpg',
        alt: 'Marble mortar and pestle with fresh red chillies, curry leaves, garlic cloves, and cumin seeds',
        width: 1593,
        height: 2048,
      },
    },
    {
      id: 'img-chillies',
      label: 'Sun-Dried Coastal Chillies',
      image: {
        src: '/images/tenants/saffron-and-salt/craft-chillies.jpg',
        alt: 'Whole sun-dried red chillies spilling from a rustic woven jute sack',
        width: 1536,
        height: 2048,
      },
    },
  ],
};

export function listAllowedMenuImages(slug: string): readonly AllowedMenuImageAsset[] {
  return ALLOWED_MENU_IMAGES_BY_SLUG[slug] ?? [];
}

export function findAllowedMenuImageBySrc(slug: string, src: string): MediaItem | null {
  const normalized = src.trim();
  if (normalized.length === 0) {
    return null;
  }

  const asset = listAllowedMenuImages(slug).find((item) => item.image.src === normalized);
  return asset ? { ...asset.image } : null;
}
