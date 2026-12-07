import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';
import type { RestaurantSiteContent, SiteNavItem } from './types';

export function buildRestaurantNavLinks(slug: string): readonly SiteNavItem[] {
  return [
    { key: 'home', label: 'Home', href: `/s/${slug}`, available: true },
    { key: 'menu', label: 'Menu', href: `/s/${slug}/menu`, available: true },
    {
      key: 'reservations',
      label: 'Reservations',
      href: `/s/${slug}/reservations`,
      available: true,
    },
    { key: 'gallery', label: 'Gallery', href: `/s/${slug}/gallery`, available: true },
    { key: 'contact', label: 'Contact', href: `/s/${slug}/contact`, available: true },
  ];
}

const SAFFRON_AND_SALT_CONTENT: RestaurantSiteContent = {
  identity: {
    slug: 'saffron-and-salt',
    name: 'Saffron & Salt',
    concept: 'Contemporary Indian Dining Room & Specialty Coffee Bar',
    city: 'Bengaluru',
    neighborhood: 'Indiranagar (Showcase)',
    establishedNote: 'Fictional Hospitality Demonstration',
    isDemo: true,
    demoNotice:
      'Saffron & Salt is a fictional restaurant created to demonstrate BizFlow hospitality websites.',
  },
  navigation: buildRestaurantNavLinks('saffron-and-salt'),
  hero: {
    eyebrow: 'Fictional Showcase · Bengaluru',
    headline: 'Regional Indian kitchens, ',
    headlineAccent: 'served at an unhurried pace.',
    subheadline:
      'Whole spices roasted each morning, coastal seafood and slow-simmered lentils by evening, and single-estate Chikmagalur coffee poured through the afternoon.',
    primaryCtaLabel: 'Reserve a Table',
    primaryCtaHref: '/s/saffron-and-salt/reservations',
    secondaryCtaLabel: 'Explore the Menu',
    secondaryCtaHref: '/s/saffron-and-salt/menu',
    hoursSummary: 'Tue – Sun · Coffee Bar 09:00 AM · Dining Room 12:00 PM – 11:00 PM',
    image: {
      src: '/images/tenants/saffron-and-salt/experience-courtyard.jpg',
      alt: 'Warmly lit courtyard dining room with patterned stone flooring, timber tables, brass table lamps, and tall glass windows at dusk',
      width: 1280,
      height: 852,
      caption:
        'The courtyard dining room at dusk — amber lamps, patterned stone, and quiet service.',
    },
  },
  story: {
    eyebrow: 'Our Story',
    title: 'Whole spices, coastal firewood, and deliberate restraint.',
    paragraphs: [
      'Saffron & Salt brings together two daily rituals under one roof: an unhurried regional dining room grounded in coastal and southern Indian pantries, and a dedicated specialty coffee bar roasting small-lot beans from Karnataka estates.',
      'Our kitchen avoids heavy cream reductions and theatrical plating. Instead, we grind masalas in stone mortars each morning, ferment rice batters overnight, and let curry leaves, kokum, black pepper, and cold-pressed coconut oil carry the flavour.',
    ],
    pillars: [
      {
        title: 'Stone-Ground Daily',
        detail:
          'Tellicherry pepper, Guntur chillies, and green cardamom toasted to order.',
      },
      {
        title: 'Single-Estate Kaapi',
        detail:
          'Washed arabica and chicory-free filter decoctions brewed across the day.',
      },
      {
        title: 'Seasonal Pantry',
        detail:
          'Menu sections shift with monsoon greens, heirloom rice, and coastal catch.',
      },
    ],
    image: {
      src: '/images/tenants/saffron-and-salt/story-spice-mortar.jpg',
      alt: 'Marble mortar and pestle with fresh red chillies, curry leaves, garlic cloves, cumin seeds, and a carved wooden spoon on dark stone',
      width: 1593,
      height: 2048,
      caption: 'Morning spice preparation on black granite before service.',
    },
  },
  signatureDishesSection: {
    eyebrow: 'Signature Dishes & Bar',
    title: 'From the Hearth & Coffee Counter',
    description:
      'A curated preview of dishes and pours defining the current season. Every price is listed in Indian Rupees (INR).',
    ctaLabel: 'Browse Complete Digital Menu',
    ctaHref: '/s/saffron-and-salt/menu',
  },
  diningExperience: {
    eyebrow: 'Atmosphere & Spaces',
    title: 'Two rhythms across the day',
    description:
      'Designed for quiet morning coffees beside the courtyard glass, transitioning into warm, lamp-lit evening dinners.',
    spaces: [
      {
        eyebrow: 'Evening Service · 18:30 – 23:00',
        title: 'The Courtyard Dining Room',
        description:
          'Warm timber tables, patterned stone flooring, and soft brass lamps set an intimate backdrop for shared coastal plates and slow conversations.',
        serviceWindow: 'Tue – Sun · Lunch & Dinner',
        image: {
          src: '/images/tenants/saffron-and-salt/experience-courtyard.jpg',
          alt: 'Warmly lit restaurant interior with patterned tile floors, timber tables, table lamps, and tall glass windows facing a leafy courtyard',
          width: 1280,
          height: 852,
        },
      },
      {
        eyebrow: 'All-Day Counter · 09:00 – 18:00',
        title: 'The Specialty Coffee Bar',
        description:
          'Single-origin Karnataka espresso, slow-dripped filter kaapi, and morning tiffin plates served across a black granite counter.',
        serviceWindow: 'Tue – Sun · Morning to Dusk',
        image: {
          src: '/images/tenants/saffron-and-salt/coffee-pour.jpg',
          alt: 'Barista pouring textured steamed coffee crema from a stainless pitcher into a dark ceramic cup on a black counter',
          width: 1280,
          height: 853,
        },
      },
    ],
  },
  galleryPreviewSection: {
    eyebrow: 'Visual Journal',
    title: 'Inside the Kitchen & Dining Room',
    description:
      'Fragments of morning espresso calibrations, hand-ground spice prep, and candlelit tables.',
    ctaLabel: 'Open Full Editorial Gallery',
    ctaHref: '/s/saffron-and-salt/gallery',
  },
  visitAndReserve: {
    eyebrow: 'Visit & Reservations',
    title: 'Join us at the table',
    description:
      'Walk-ins are always welcome at the coffee bar. Evening dining tables and group seatings can be requested ahead.',
    hours: [
      {
        days: 'Tuesday – Friday',
        hours: '09:00 AM – 11:00 PM',
        note: 'Coffee bar from 09:00',
      },
      {
        days: 'Saturday – Sunday',
        hours: '08:30 AM – 11:30 PM',
        note: 'Morning tiffin till noon',
      },
      { days: 'Monday', hours: 'Closed', note: 'Kitchen rest & spice roasting' },
    ],
    contact: {
      addressLine1: 'Plot 00, Demo Hospitality Lane',
      addressLine2: 'Fictional Showcase District, Bengaluru 560000',
      phoneDisplay: '+91 80 0000 0000 (Demonstration Only)',
      email: 'reservations@saffron-and-salt.example',
      demoDisclaimer:
        'Fictional demonstration details only — this address, phone number, and email do not belong to an operating restaurant.',
    },
    reservationNote:
      'Submit a demonstration table request online (1–8 guests) or send a private dining enquiry for larger gatherings. Requests validate service rules locally without holding live tables.',
    reservationCtaLabel: 'Reserve a Table',
    reservationCtaHref: '/s/saffron-and-salt/reservations',
    enquiryCtaLabel: 'Private Dining & Enquiries',
    enquiryCtaHref: '/s/saffron-and-salt/contact?category=private-dining',
  },
  visibility: {
    hero: true,
    story: true,
    signatureDishes: true,
    diningExperience: true,
    galleryPreview: true,
    visitAndReserve: true,
  },
};

const DEMO_SITE_CONTENT: Readonly<Record<string, RestaurantSiteContent>> = {
  'saffron-and-salt': SAFFRON_AND_SALT_CONTENT,
};

export function getRestaurantSiteContent(slug: string): RestaurantSiteContent | null {
  const tenant = resolveTenantBySlug(slug);
  if (!tenant) {
    return null;
  }

  return DEMO_SITE_CONTENT[tenant.slug] ?? null;
}
