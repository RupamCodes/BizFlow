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
      id: 'img-coastal-fish',
      label: 'Seared Coastal Sea Bass & Prawns',
      image: {
        src: '/images/tenants/saffron-and-salt/dish-coastal-catch.jpg',
        alt: 'Crisp dark-skin seared sea bass fillet with coastal prawns and chopped herbs in a warm reduction inside a minimalist porcelain coupe bowl',
        width: 900,
        height: 1600,
      },
    },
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
      id: 'img-tasting-bowls',
      label: 'Stoneware Small Plates',
      image: {
        src: '/images/tenants/saffron-and-salt/dish-tasting-bowls.jpg',
        alt: 'Two fine-dining ceramic stoneware tasting bowls garnished with micro-herbs and spice crumble on a honed dark slate table',
        width: 1600,
        height: 1204,
      },
    },
    {
      id: 'img-espresso-timber',
      label: 'Chikmagalur Espresso & Cortado',
      image: {
        src: '/images/tenants/saffron-and-salt/coffee-espresso-timber.jpg',
        alt: 'Freshly extracted golden espresso crema in a minimalist white porcelain demitasse cup resting on warm timber grain',
        width: 1600,
        height: 1200,
      },
    },
    {
      id: 'img-botanical-glass',
      label: 'Zero-Proof Botanical Spritz',
      image: {
        src: '/images/tenants/saffron-and-salt/closing-botanical-glass.jpg',
        alt: 'Cut-crystal highball botanical drink catching a crisp beam of warm sunlight across a dark slatted timber table',
        width: 1600,
        height: 1066,
      },
    },
    {
      id: 'img-sculpted-dessert',
      label: 'Sculpted Cacao & Spice Finish',
      image: {
        src: '/images/tenants/saffron-and-salt/dish-sculpted-dessert.jpg',
        alt: 'Sculptural matte porcelain dessert bowl containing dark cacao, toasted crumble, and edible flowers set over moss and dark walnut timber',
        width: 1600,
        height: 1537,
      },
    },
    {
      id: 'img-spice-mortar',
      label: 'Hand-Ground Spice Mortar',
      image: {
        src: '/images/tenants/saffron-and-salt/story-spice-mortar.jpg',
        alt: 'Marble mortar and pestle with fresh red chillies, curry leaves, garlic cloves, and cumin seeds on black granite',
        width: 1593,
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
