import type { MediaItem } from '@/modules/website/types';

export type DietaryTag = 'veg' | 'non-veg' | 'vegan' | 'jain' | 'gluten-free';

export interface DietaryTagMeta {
  key: DietaryTag;
  label: string;
  shortLabel: string;
  description: string;
}

export const DIETARY_TAG_ORDER: readonly DietaryTag[] = [
  'veg',
  'non-veg',
  'vegan',
  'jain',
  'gluten-free',
];

export const DIETARY_TAG_META: Readonly<Record<DietaryTag, DietaryTagMeta>> = {
  veg: {
    key: 'veg',
    label: 'Vegetarian',
    shortLabel: 'Veg',
    description: 'Prepared without meat, poultry, or seafood.',
  },
  'non-veg': {
    key: 'non-veg',
    label: 'Non-Vegetarian',
    shortLabel: 'Non-Veg',
    description: 'Contains seafood, poultry, or meat.',
  },
  vegan: {
    key: 'vegan',
    label: 'Vegan',
    shortLabel: 'Vegan',
    description: 'Plant-based ingredients without dairy, ghee, butter, or honey.',
  },
  jain: {
    key: 'jain',
    label: 'Jain',
    shortLabel: 'Jain',
    description: 'Prepared without onion, garlic, or root vegetables.',
  },
  'gluten-free': {
    key: 'gluten-free',
    label: 'Gluten-Free',
    shortLabel: 'GF',
    description: 'Formulated without wheat, maida, or barley ingredients.',
  },
};

export interface MenuCategory {
  id: string;
  businessSlug: string;
  slug: string;
  name: string;
  description: string;
  displayOrder: number;
  isVisible: boolean;
}

export interface MenuItem {
  id: string;
  businessSlug: string;
  categoryId: string;
  name: string;
  description: string;
  pricePaise: number;
  dietaryTags: readonly DietaryTag[];
  ingredients: readonly string[];
  allergens?: readonly string[];
  notes?: string;
  isAvailable: boolean;
  isFeatured: boolean;
  featuredPlacement?: 'photographed' | 'print-list';
  displayOrder: number;
  image?: MediaItem;
}

export interface MenuFilterParams {
  categorySlug?: string;
  query?: string;
  dietary?: readonly DietaryTag[];
}

export interface MenuCategoryGroup {
  category: MenuCategory;
  items: readonly MenuItem[];
}

export interface RestaurantMenuData {
  businessSlug: string;
  currency: 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD';
  allergyDisclaimer: string;
  categories: readonly MenuCategory[];
  items: readonly MenuItem[];
}
