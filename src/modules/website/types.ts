/**
 * Typed content architecture for BizFlow customer-facing restaurant websites.
 * Designed to map cleanly to PostgreSQL tables (`businesses`, `website_sections`,
 * `menu_items`, `media_assets`) in Phase 05.
 *
 * This file provides the internal types used by components.
 * The source of truth is now the Zod-validated RestaurantConfig in @/core/config/restaurant-config.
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
  signatureDishesSection: {
    eyebrow: string;
    title: string;
    description: string;
    ctaLabel: string;
    ctaHref: string;
  };
  diningExperience: {
    eyebrow: string;
    title: string;
    description: string;
    spaces: readonly [DiningExperienceSpace, DiningExperienceSpace];
  };
  galleryPreviewSection: {
    eyebrow: string;
    title: string;
    description: string;
    ctaLabel: string;
    ctaHref: string;
  };
  visitAndReserve: {
    eyebrow: string;
    title: string;
    description: string;
    hours: readonly OpeningHourRow[];
    contact: ContactConfig;
    reservationNote: string;
    reservationCtaLabel: string;
    reservationCtaHref: string;
    enquiryCtaLabel: string;
    enquiryCtaHref: string;
  };
  visibility: SectionVisibility;
}

// Re-export the new config types for consumers that need them
export type {
  RestaurantConfig,
  BusinessIdentity as ConfigBusinessIdentity,
  BrandIdentity,
  HomepageContent,
  MenuConfig,
  ContactConfig as ConfigContactConfig,
  ReservationConfig,
  FeatureSwitches,
  SeoConfig,
  RestaurantConfigRegistry,
} from '@/core/config/restaurant-config';