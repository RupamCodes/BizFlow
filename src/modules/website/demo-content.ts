import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';
import type { RestaurantSiteContent } from './types';

const SAFFRON_AND_SALT_CONTENT: RestaurantSiteContent = {
  identity: {
    slug: 'saffron-and-salt',
    name: 'Saffron & Salt',
    concept: 'Contemporary Indian Dining Room & Specialty Coffee Bar',
    city: 'Bengaluru',
    neighborhood: 'Indiranagar',
    establishedNote: 'Fictional Hospitality Demonstration',
    isDemo: true,
    demoNotice:
      'Saffron & Salt is a fictional restaurant created to demonstrate BizFlow hospitality websites.',
  },
  navigation: [
    { key: 'home', label: 'Home', href: '#top', available: true },
    { key: 'menu', label: 'Menu', href: '#menu', available: true },
    { key: 'story', label: 'Our Story', href: '#story', available: true },
    { key: 'gallery', label: 'Gallery', href: '#gallery', available: true },
    { key: 'visit', label: 'Visit Us', href: '#visit', available: true },
  ],
  hero: {
    eyebrow: 'Indiranagar · Bengaluru',
    headline: 'Regional Indian kitchens, ',
    headlineAccent: 'served at an unhurried pace.',
    subheadline:
      'Whole spices roasted each morning, coastal seafood and slow-simmered lentils by evening, and single-estate Chikmagalur coffee poured through the afternoon.',
    primaryCtaLabel: 'Reserve a Table',
    primaryCtaHref: '#visit',
    secondaryCtaLabel: 'View Signature Dishes',
    secondaryCtaHref: '#menu',
    hoursSummary: 'Tue – Sun · Coffee Bar 09:00 AM · Dining Room 12:00 PM – 11:00 PM',
    image: {
      src: '/images/tenants/saffron-and-salt/hero-dining-room.jpg',
      alt: 'Sunlit dining room with crisp white table linens, woven cane armchairs, and tall arched timber doors',
      width: 1280,
      height: 853,
      caption: 'The main dining room — linen, woven cane, and quiet afternoon light.',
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
      width: 1280,
      height: 1645,
      caption: 'Morning spice preparation on black granite before service.',
    },
  },
  signatureDishes: {
    eyebrow: 'Signature Dishes & Bar',
    title: 'From the Hearth & Coffee Counter',
    description:
      'A curated preview of dishes and pours defining the current season. Every price is listed in Indian Rupees (INR).',
    fullMenuNote:
      'Preview selection — full interactive menu with filters arrives in Phase 03B.',
    photographed: [
      {
        id: 'dish-coastal-fish',
        name: 'Kundapura Curry-Leaf Seared Catch',
        category: 'Coastal Hearth',
        description:
          'Whole catch marinated in roasted coriander, black pepper, tamarind, and blistered curry leaves, pan-seared crisp.',
        pricePaise: 72000,
        dietaryTags: ['Pescatarian', 'Gluten-Free'],
        image: {
          src: '/images/tenants/saffron-and-salt/dish-coastal-fish.jpg',
          alt: 'Pan-seared whole coastal fish finished with crispy dark-green curry leaves and roasted spices on a ceramic plate',
          width: 1280,
          height: 914,
        },
      },
      {
        id: 'dish-mylari-dosa',
        name: 'Mylari Butter & Coconut Set Dosa',
        category: 'Fermented & Griddle',
        description:
          'Soft-centred fermented rice and lentil dosa griddled with cultured white butter, served on banana leaf with fresh coconut chutney.',
        pricePaise: 38000,
        dietaryTags: ['Vegetarian', 'Gluten-Free'],
        image: {
          src: '/images/tenants/saffron-and-salt/dish-mylari-dosa.jpg',
          alt: 'Golden crisp folded Mylari dosa topped with melting white butter beside fresh coconut chutney on a banana leaf',
          width: 1280,
          height: 1707,
        },
      },
      {
        id: 'dish-filter-kaapi',
        name: 'Chikmagalur Brass-Davara Filter Kaapi',
        category: 'Specialty Coffee Bar',
        description:
          'Slow-dripped dark-medium Chikmagalur arabica pulled with farm milk to a fine foam in traditional steel tumblers.',
        pricePaise: 24000,
        dietaryTags: ['Vegetarian'],
        image: {
          src: '/images/tenants/saffron-and-salt/filter-kaapi.jpg',
          alt: 'Row of foaming South Indian filter coffee served in gleaming stainless steel tumblers on a tray',
          width: 1280,
          height: 1678,
        },
      },
    ],
    printList: [
      {
        id: 'dish-aubergine-bharta',
        name: 'Charred Aubergine & Sesame Bharta',
        category: 'Small Plates',
        description:
          'Ember-roasted brinjal folded with toasted white sesame, charred shallots, green chilli, and cold-pressed mustard oil.',
        pricePaise: 44000,
        dietaryTags: ['Vegan', 'Gluten-Free'],
      },
      {
        id: 'dish-ghee-mushroom',
        name: 'Mangalorean Ghee Roast Oyster Mushrooms',
        category: 'Small Plates',
        description:
          'Hand-torn oyster mushrooms glazed in aged cow ghee, Byadagi chilli paste, fenugreek, and jaggery.',
        pricePaise: 48000,
        dietaryTags: ['Vegetarian', 'Jain option'],
      },
      {
        id: 'dish-kokum-spritz',
        name: 'Smoked Kokum & Nannari Tonic',
        category: 'Zero-Proof Bar',
        description:
          'Sun-dried Ratnagiri kokum reduction layered with wild sarsaparilla root syrup, lime zest, and sparkling water.',
        pricePaise: 29000,
        dietaryTags: ['Vegan'],
      },
      {
        id: 'dish-cardamom-custard',
        name: 'Palm Jaggery & Green Cardamom Baked Custard',
        category: 'Desserts',
        description:
          'Silky baked custard infused with crushed Idukki green cardamom pods and finished with salted palm-sugar caramel.',
        pricePaise: 34000,
        dietaryTags: ['Vegetarian', 'Gluten-Free'],
      },
    ],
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
  galleryPreview: {
    eyebrow: 'Visual Journal',
    title: 'Inside the Kitchen & Dining Room',
    description:
      'Fragments of morning espresso calibrations, hand-ground spice prep, and candlelit tables.',
    phaseNote: 'Curated preview — full filterable gallery arrives in Phase 03B.',
    images: [
      {
        src: '/images/tenants/saffron-and-salt/gallery-espresso.jpg',
        alt: 'Close-up espresso extraction pouring into a dark stoneware cup at the coffee bar',
        width: 1280,
        height: 853,
        caption: 'Morning espresso calibration · Chikmagalur estate roast',
      },
      {
        src: '/images/tenants/saffron-and-salt/filter-kaapi.jpg',
        alt: 'Foaming South Indian filter coffee in stainless steel tumblers',
        width: 1280,
        height: 1678,
        caption: 'Freshly pulled filter kaapi at the morning counter',
      },
      {
        src: '/images/tenants/saffron-and-salt/story-spice-mortar.jpg',
        alt: 'Stone mortar with whole chillies, garlic, cumin, and curry leaves',
        width: 1280,
        height: 1645,
        caption: 'Whole spices ground before each dinner service',
      },
    ],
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
      addressLine1: '42, 12th Main Road (Demo Address)',
      addressLine2: 'Indiranagar, Bengaluru 560038',
      phoneDisplay: '+91 80 0000 0142 (Demo line)',
      email: 'reservations@saffronandsalt.demo',
      demoDisclaimer:
        'Demonstration contact details only — Saffron & Salt is a fictional showcase restaurant.',
    },
    reservationNote:
      'Interactive reservation requests and private dining enquiries are scheduled for Phase 03B & Phase 05.',
    reservationCtaLabel: 'Request a Table (Demo Preview)',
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
