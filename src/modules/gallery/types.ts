import type { MediaItem } from '@/modules/website/types';

export type GalleryCategory = 'interiors' | 'culinary' | 'coffee-bar' | 'craft';

export const GALLERY_CATEGORY_ORDER: readonly GalleryCategory[] = [
  'interiors',
  'culinary',
  'coffee-bar',
  'craft',
];

export const GALLERY_CATEGORY_LABELS: Readonly<Record<GalleryCategory, string>> = {
  interiors: 'Interiors & Dining Room',
  culinary: 'From the Hearth',
  'coffee-bar': 'Coffee Bar',
  craft: 'Spices & Craft',
};

export interface GalleryAttribution {
  author: string;
  licenseName: string;
  licenseUrl: string;
  sourceUrl: string;
  modificationNote: string;
}

export interface GalleryEntry {
  id: string;
  businessSlug: string;
  category: GalleryCategory;
  title: string;
  caption: string;
  aspect: '3/2' | '4/3' | '3/4' | '4/5';
  spanHint: 'wide' | 'standard';
  featuredOnHome: boolean;
  displayOrder: number;
  image: MediaItem;
  attribution: GalleryAttribution;
}

export interface RestaurantGalleryData {
  businessSlug: string;
  eyebrow: string;
  title: string;
  description: string;
  entries: readonly GalleryEntry[];
}
