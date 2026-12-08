import { getRestaurantConfig } from '@/core/tenant/resolve-tenant';
import type { RestaurantSiteContent, SiteNavItem } from './types';
import type { FeaturedMenuSections } from '@/modules/menu/queries';
import type { GalleryEntry } from '@/modules/gallery/types';

/**
 * Build navigation links for a restaurant tenant
 */
export function buildRestaurantNavLinks(slug: string): readonly SiteNavItem[] {
  const config = getRestaurantConfig(slug);
  const baseHref = config ? `/s/${slug}` : `/s/${slug}`;

  const links: SiteNavItem[] = [
    { key: 'home', label: 'Home', href: baseHref, available: true },
    { key: 'menu', label: 'Menu', href: `${baseHref}/menu`, available: true },
    { key: 'reservations', label: 'Reservations', href: `${baseHref}/reservations`, available: true },
    { key: 'gallery', label: 'Gallery', href: `${baseHref}/gallery`, available: true },
    { key: 'contact', label: 'Contact', href: `${baseHref}/contact`, available: true },
  ];

  // Filter based on feature switches
  if (config) {
    if (!config.features.digitalMenu) {
      const menuIndex = links.findIndex(l => l.key === 'menu');
      if (menuIndex >= 0) links.splice(menuIndex, 1);
    }
    if (!config.features.reservations) {
      const resIndex = links.findIndex(l => l.key === 'reservations');
      if (resIndex >= 0) links.splice(resIndex, 1);
    }
    if (!config.features.gallery) {
      const galIndex = links.findIndex(l => l.key === 'gallery');
      if (galIndex >= 0) links.splice(galIndex, 1);
    }
    // Enquiry form is part of contact, keep contact but hide enquiry CTA if disabled
  }

  return links;
}

export function buildPublicDemoNavLinks(): readonly SiteNavItem[] {
  return [
    { key: 'home', label: 'Home', href: '/', available: true },
    { key: 'menu', label: 'Menu', href: '/menu', available: true },
    { key: 'reservations', label: 'Reservations', href: '/reservations', available: true },
    { key: 'gallery', label: 'Gallery', href: '/gallery', available: true },
    { key: 'contact', label: 'Contact', href: '/contact', available: true },
  ];
}

function convertToRestaurantSiteContent(config: ReturnType<typeof getRestaurantConfig>, isPublicDemo: boolean): RestaurantSiteContent | null {
  if (!config) return null;

  const baseHref = isPublicDemo ? '' : `/s/${config.business.slug}`;
  const { business, homepage, contact, reservations, features } = config;

  const navLinks = isPublicDemo ? buildPublicDemoNavLinks() : buildRestaurantNavLinks(business.slug);

  return {
    identity: {
      slug: business.slug,
      name: business.name,
      concept: business.tagline || homepage.hero.subheadline,
      city: business.address.city,
      neighborhood: business.address.line2 || business.address.city,
      establishedNote: business.establishedYear ? `Established ${business.establishedYear}` : (business.isDemo ? 'Fictional Hospitality Demonstration' : ''),
      isDemo: business.isDemo,
      demoNotice: business.demoNotice || 'This is a fictional demonstration.',
    },
    navigation: navLinks,
    hero: {
      eyebrow: homepage.hero.eyebrow || '',
      headline: homepage.hero.headline,
      headlineAccent: homepage.hero.headlineAccent,
      subheadline: homepage.hero.subheadline,
      primaryCtaLabel: homepage.hero.primaryCta.label,
      primaryCtaHref: `${baseHref}${homepage.hero.primaryCta.href}`,
      secondaryCtaLabel: homepage.hero.secondaryCta.label,
      secondaryCtaHref: `${baseHref}${homepage.hero.secondaryCta.href}`,
      hoursSummary: homepage.hero.hoursSummary,
      image: homepage.hero.image,
    },
    story: {
      eyebrow: homepage.story.eyebrow || '',
      title: homepage.story.title,
      paragraphs: homepage.story.paragraphs,
      pillars: homepage.story.pillars,
      image: homepage.story.image,
    },
    signatureDishesSection: {
      eyebrow: homepage.signatureDishesSection.eyebrow || '',
      title: homepage.signatureDishesSection.title,
      description: homepage.signatureDishesSection.description,
      ctaLabel: homepage.signatureDishesSection.cta.label,
      ctaHref: `${baseHref}${homepage.signatureDishesSection.cta.href}`,
    },
    diningExperience: {
      eyebrow: homepage.diningExperience.eyebrow || '',
      title: homepage.diningExperience.title,
      description: homepage.diningExperience.description,
      spaces: homepage.diningExperience.spaces as [typeof homepage.diningExperience.spaces[0], typeof homepage.diningExperience.spaces[1]],
    },
    galleryPreviewSection: {
      eyebrow: homepage.galleryPreviewSection.eyebrow || '',
      title: homepage.galleryPreviewSection.title,
      description: homepage.galleryPreviewSection.description,
      ctaLabel: homepage.galleryPreviewSection.cta.label,
      ctaHref: `${baseHref}${homepage.galleryPreviewSection.cta.href}`,
    },
    visitAndReserve: {
      eyebrow: homepage.visitAndReserve.eyebrow || '',
      title: homepage.visitAndReserve.title,
      description: homepage.visitAndReserve.description,
      hours: homepage.visitAndReserve.hours,
      contact: {
        addressLine1: homepage.visitAndReserve.contact.addressLine1,
        addressLine2: homepage.visitAndReserve.contact.addressLine2 || '',
        phoneDisplay: homepage.visitAndReserve.contact.phoneDisplay,
        email: homepage.visitAndReserve.contact.email,
        demoDisclaimer: homepage.visitAndReserve.contact.demoDisclaimer || '',
      },
      reservationNote: homepage.visitAndReserve.reservationNote,
      reservationCtaLabel: homepage.visitAndReserve.reservationCta.label,
      reservationCtaHref: `${baseHref}${homepage.visitAndReserve.reservationCta.href}`,
      enquiryCtaLabel: homepage.visitAndReserve.enquiryCta.label,
      enquiryCtaHref: `${baseHref}${homepage.visitAndReserve.enquiryCta.href}`,
    },
    visibility: homepage.visibility,
  };
}

const DEMO_SITE_CONTENT: Readonly<Record<string, RestaurantSiteContent>> = {
  'saffron-and-salt': convertToRestaurantSiteContent(getRestaurantConfig('saffron-and-salt'), false)!,
};

const PUBLIC_DEMO_SITE_CONTENT: Readonly<Record<string, RestaurantSiteContent>> = {
  'saffron-and-salt': convertToRestaurantSiteContent(getRestaurantConfig('saffron-and-salt'), true)!,
};

/**
 * Get restaurant site content for a tenant slug
 */
export function getRestaurantSiteContent(
  slug: string,
  options?: { publicDemo?: boolean }
): RestaurantSiteContent | null {
  const config = getRestaurantConfig(slug);
  if (!config) {
    return null;
  }

  const usePublicDemo = options?.publicDemo ?? process.env.BIZFLOW_DEPLOYMENT_MODE === 'public-demo';
  const contentMap = usePublicDemo ? PUBLIC_DEMO_SITE_CONTENT : DEMO_SITE_CONTENT;

  return contentMap[config.business.slug] ?? null;
}

/**
 * Get restaurant site content directly from config (for new tenants not in static map)
 */
export function getRestaurantSiteContentFromConfig(
  slug: string,
  options?: { publicDemo?: boolean }
): RestaurantSiteContent | null {
  const config = getRestaurantConfig(slug);
  if (!config) {
    return null;
  }

  const usePublicDemo = options?.publicDemo ?? process.env.BIZFLOW_DEPLOYMENT_MODE === 'public-demo';
  return convertToRestaurantSiteContent(config, usePublicDemo);
}