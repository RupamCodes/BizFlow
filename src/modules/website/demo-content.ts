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

export function buildPublicDemoNavLinks(): readonly SiteNavItem[] {
  return [
    { key: 'home', label: 'Home', href: '/', available: true },
    { key: 'menu', label: 'Menu', href: '/menu', available: true },
    {
      key: 'reservations',
      label: 'Reservations',
      href: '/reservations',
      available: true,
    },
    { key: 'gallery', label: 'Gallery', href: '/gallery', available: true },
    { key: 'contact', label: 'Contact', href: '/contact', available: true },
  ];
}

function buildSaffronAndSaltContent(
  navigation: readonly SiteNavItem[],
  isPublicDemo: boolean
): RestaurantSiteContent {
  const baseHref = isPublicDemo ? '' : '/s/saffron-and-salt';
  const demoNotice =
    'Saffron & Salt is a fictional restaurant website concept, designed and developed by Rupam Dolui.';

  return {
    identity: {
      slug: 'saffron-and-salt',
      name: 'Saffron & Salt',
      concept: 'Contemporary Indian Dining Room & Specialty Coffee Bar',
      city: 'Bengaluru',
      neighborhood: 'Indiranagar (Showcase)',
      establishedNote: 'Fictional Hospitality Demonstration',
      isDemo: true,
      demoNotice,
    },
    navigation,
    hero: {
      eyebrow: 'Fictional Showcase · Bengaluru',
      headline: 'Regional Indian kitchens, ',
      headlineAccent: 'served at an unhurried pace.',
      subheadline:
        'Whole spices roasted each morning, coastal seafood and slow-simmered lentils by evening, and single-estate Chikmagalur coffee poured through the afternoon.',
      primaryCtaLabel: 'Reserve a Table',
      primaryCtaHref: `${baseHref}/reservations`,
      secondaryCtaLabel: 'Explore the Menu',
      secondaryCtaHref: `${baseHref}/menu`,
      hoursSummary: 'Tue – Sun · Coffee Bar 09:00 AM · Dining Room 12:00 PM – 11:00 PM',
      image: {
        src: '/images/tenants/saffron-and-salt/hero-pavilion-twilight.jpg',
        alt: 'Twilight view into a symmetrical lime-plaster and timber pavilion with glowing amber doors and stone floor reflections',
        width: 1600,
        height: 1010,
        caption: 'Evening threshold — open timber doors glowing over cool dusk stone.',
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
        src: '/images/tenants/saffron-and-salt/interior-veranda-dining.jpg',
        alt: 'Sunlit veranda dining colonnade with dark vaulted timber rafters, tall French doors, copper table lamps, and stone floor',
        width: 1600,
        height: 1224,
        caption: 'Morning light across the veranda tables.',
      },
    },
    signatureDishesSection: {
      eyebrow: 'Signature Dishes & Bar',
      title: 'From the Hearth & Coffee Counter',
      description:
        'A curated preview of dishes and pours defining the current season. Every price is listed in Indian Rupees (INR).',
      ctaLabel: 'Browse Complete Digital Menu',
      ctaHref: `${baseHref}/menu`,
    },
    diningExperience: {
      eyebrow: 'Atmosphere & Spaces',
      title: 'Two rhythms across the day',
      description:
        'Designed for quiet morning coffees beside the courtyard glass, transitioning into warm, lamp-lit evening dinners.',
      spaces: [
        {
          eyebrow: 'Evening Service · 18:30 – 23:00',
          title: 'The Evening Salon',
          description:
            'Woven cane seating, dark timber vitrines, and flickering table candles frame slow coastal dinners across an unhurried evening.',
          serviceWindow: 'Tue – Sun · Lunch & Dinner',
          image: {
            src: '/images/tenants/saffron-and-salt/private-dining-salon.jpg',
            alt: 'Warmly lit architectural dining salon at dusk with candle lanterns, cane seating, and tall arched passage into the main room',
            width: 1600,
            height: 1066,
          },
        },
        {
          eyebrow: 'All-Day Bar & Counter · 09:00 – 23:00',
          title: 'The Botanical & Coffee Bar',
          description:
            'Single-estate Karnataka espresso by morning giving way to kokum infusions and citrus shrubs served along oiled teak.',
          serviceWindow: 'Tue – Sun · All Day',
          image: {
            src: '/images/tenants/saffron-and-salt/closing-botanical-glass.jpg',
            alt: 'Cut-crystal highball botanical drink catching a crisp beam of warm sunlight across a dark slatted timber table',
            width: 1600,
            height: 1066,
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
      ctaHref: `${baseHref}/gallery`,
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
      reservationCtaHref: `${baseHref}/reservations`,
      enquiryCtaLabel: 'Private Dining & Enquiries',
      enquiryCtaHref: `${baseHref}/contact?category=private-dining`,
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
}

const SAFFRON_AND_SALT_CONTENT: RestaurantSiteContent = buildSaffronAndSaltContent(
  buildRestaurantNavLinks('saffron-and-salt'),
  false
);

const SAFFRON_AND_SALT_PUBLIC_DEMO_CONTENT: RestaurantSiteContent =
  buildSaffronAndSaltContent(buildPublicDemoNavLinks(), true);

const DEMO_SITE_CONTENT: Readonly<Record<string, RestaurantSiteContent>> = {
  'saffron-and-salt': SAFFRON_AND_SALT_CONTENT,
};

const PUBLIC_DEMO_SITE_CONTENT: Readonly<Record<string, RestaurantSiteContent>> = {
  'saffron-and-salt': SAFFRON_AND_SALT_PUBLIC_DEMO_CONTENT,
};

export function getRestaurantSiteContent(
  slug: string,
  options?: { publicDemo?: boolean }
): RestaurantSiteContent | null {
  const tenant = resolveTenantBySlug(slug);
  if (!tenant) {
    return null;
  }

  const usePublicDemo =
    options?.publicDemo ?? process.env.BIZFLOW_DEPLOYMENT_MODE === 'public-demo';
  const contentMap = usePublicDemo ? PUBLIC_DEMO_SITE_CONTENT : DEMO_SITE_CONTENT;

  return contentMap[tenant.slug] ?? null;
}
