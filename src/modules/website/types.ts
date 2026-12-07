/**
 * Typed content architecture for BizFlow customer-facing restaurant websites.
 * Designed to map cleanly to PostgreSQL tables (`businesses`, `website_sections`,
 * `menu_items`, `media_assets`) in Phase 05.
 */

export interface MediaItem {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface SiteNavItem {
  key: string;
  label: string;
  href: string;
  available?: boolean;
}

export interface BusinessIdentity {
  slug: string;
  name: string;
  concept: string;
  city: string;
  neighborhood: string;
  establishedNote: string;
  isDemo: boolean;
  demoNotice: string;
}

export interface HeroContent {
  eyebrow: string;
  headline: string;
  headlineAccent: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  hoursSummary: string;
  image: MediaItem;
}

export interface StoryPillar {
  title: string;
  detail: string;
}

export interface StoryContent {
  eyebrow: string;
  title: string;
  paragraphs: readonly string[];
  pillars: readonly StoryPillar[];
  image: MediaItem;
}

export interface FeaturedDish {
  id: string;
  name: string;
  category: string;
  description: string;
  pricePaise: number;
  dietaryTags: readonly string[];
  image?: MediaItem;
}

export interface DiningExperienceSpace {
  eyebrow: string;
  title: string;
  description: string;
  serviceWindow: string;
  image: MediaItem;
}

export interface OpeningHourRow {
  days: string;
  hours: string;
  note?: string;
}

export interface ContactConfig {
  addressLine1: string;
  addressLine2: string;
  phoneDisplay: string;
  email: string;
  demoDisclaimer: string;
}

export interface SectionVisibility {
  hero: boolean;
  story: boolean;
  signatureDishes: boolean;
  diningExperience: boolean;
  galleryPreview: boolean;
  visitAndReserve: boolean;
}

export interface RestaurantSiteContent {
  identity: BusinessIdentity;
  navigation: readonly SiteNavItem[];
  hero: HeroContent;
  story: StoryContent;
  signatureDishes: {
    eyebrow: string;
    title: string;
    description: string;
    fullMenuNote: string;
    photographed: readonly FeaturedDish[];
    printList: readonly FeaturedDish[];
  };
  diningExperience: {
    eyebrow: string;
    title: string;
    description: string;
    spaces: readonly [DiningExperienceSpace, DiningExperienceSpace];
  };
  galleryPreview: {
    eyebrow: string;
    title: string;
    description: string;
    phaseNote: string;
    images: readonly MediaItem[];
  };
  visitAndReserve: {
    eyebrow: string;
    title: string;
    description: string;
    hours: readonly OpeningHourRow[];
    contact: ContactConfig;
    reservationNote: string;
    reservationCtaLabel: string;
  };
  visibility: SectionVisibility;
}
