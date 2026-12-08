#!/usr/bin/env tsx
/**
 * Tenant Creation CLI
 *
 * Usage:
 *   npm run tenant:create -- --slug client-restaurant
 *   npm run tenant:create -- --slug client-restaurant --name "Client Restaurant" --interactive
 *
 * This script creates a new tenant configuration file structure.
 * It validates the slug, generates starter configuration, and creates asset directories.
 */

import { promises as fs } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { restaurantConfigSchema, type RestaurantConfig } from '../src/core/config/restaurant-config';
import { defaultDesignTokens } from '../src/core/config/tenant-registry';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '..');

// ============================================================================
// CLI Argument Parsing
// ============================================================================

const argsSchema = z.object({
  slug: z.string().min(2).max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(1).max(100).optional(),
  category: z.enum(['fine-dining', 'casual-dining', 'cafe', 'bakery', 'bar', 'food-truck', 'catering', 'cloud-kitchen', 'other']).optional(),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD']).optional(),
  timezone: z.string().optional(),
  interactive: z.boolean().optional(),
  dryRun: z.boolean().optional(),
});

function parseArgs(): z.infer<typeof argsSchema> {
  const args = process.argv.slice(2);
  const parsed: Record<string, string | boolean> = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const nextArg = args[i + 1];
      if (nextArg && !nextArg.startsWith('--')) {
        parsed[key] = nextArg;
        i++;
      } else {
        parsed[key] = true;
      }
    }
  }

  return argsSchema.parse(parsed);
}

// ============================================================================
// Configuration Generation
// ============================================================================

// Generate a slug from a restaurant name (internal utility, not exported)
// Kept for potential future use in slug generation
function generateSlugVariations(baseName: string): string[] {
  return baseName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .join('-');
}

function generateStarterConfig(options: {
  slug: string;
  name: string;
  category: string;
  currency: 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD';
  timezone: string;
}): RestaurantConfig {
  const { slug, name, category, currency, timezone } = options;

  // Generate a color palette based on category
  const categoryPalettes: Record<string, { primary: string; secondary: string; accent: string }> = {
    'fine-dining': { primary: '#B8860B', secondary: '#1A1A2E', accent: '#D4A574' },
    'casual-dining': { primary: '#C0392B', secondary: '#2C3E50', accent: '#E74C3C' },
    'cafe': { primary: '#5D4037', secondary: '#2E7D32', accent: '#FF8F00' },
    'bakery': { primary: '#D2691E', secondary: '#8D6E63', accent: '#FFB300' },
    'bar': { primary: '#1A237E', secondary: '#BF360C', accent: '#FFD600' },
    'food-truck': { primary: '#E65100', secondary: '#B71C1C', accent: '#FFC107' },
    'catering': { primary: '#00695C', secondary: '#4A148C', accent: '#FFA000' },
    'cloud-kitchen': { primary: '#1565C0', secondary: '#6A1B9A', accent: '#00E676' },
    'other': { primary: '#37474F', secondary: '#546E7A', accent: '#FFCA28' },
  };

  const palette = categoryPalettes[category] || categoryPalettes.other;

  return {
    business: {
      slug,
      name,
      tagline: `Experience ${name.toLowerCase()} — where every detail matters.`,
      description: `A ${category.replace('-', ' ')} showcasing the best of local flavors and hospitality.`,
      logo: {
        light: `/images/tenants/${slug}/logo-light.svg`,
        dark: `/images/tenants/${slug}/logo-dark.svg`,
        markOnly: `/images/tenants/${slug}/logo-mark.svg`,
      },
      favicon: `/images/tenants/${slug}/favicon.ico`,
      category: category as RestaurantConfig['business']['category'],
      currency,
      timezone,
      address: {
        line1: '123 Restaurant Street',
        line2: 'Neighborhood District',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560000',
        country: 'India',
      },
      establishedYear: new Date().getFullYear(),
      isDemo: true,
      demoNotice: `${name} is a fictional restaurant website concept for BizFlow architecture validation.`,
    },
    brand: {
      primaryColor: palette.primary,
      primaryColorHover: lightenColor(palette.primary, 15),
      primaryColorForeground: isDarkColor(palette.primary) ? '#FFFFFF' : '#141210',
      secondaryColor: palette.secondary,
      secondaryColorHover: lightenColor(palette.secondary, 15),
      secondaryColorForeground: isDarkColor(palette.secondary) ? '#FFFFFF' : '#141210',
      accentColor: palette.accent,
      accentColorHover: lightenColor(palette.accent, 15),
      accentColorForeground: isDarkColor(palette.accent) ? '#141210' : '#FFFFFF',
      backgroundColor: '#FAFAFA',
      surfaceColor: '#FFFFFF',
      elevatedSurfaceColor: '#FFFFFF',
      textPrimaryColor: '#1B1B1B',
      textSecondaryColor: '#424242',
      textMutedColor: '#757575',
      textInverseColor: '#FAFAFA',
      borderSubtleColor: '#E0E0E0',
      borderEmphasisColor: palette.primary,
      fontDisplay: '"Playfair Display", Georgia, serif',
      fontBody: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontMono: '"JetBrains Mono", "Fira Code", monospace',
      logo: {
        primary: `/images/tenants/${slug}/logo-primary.svg`,
        markOnly: `/images/tenants/${slug}/logo-mark.svg`,
        horizontal: `/images/tenants/${slug}/logo-horizontal.svg`,
        favicon: `/images/tenants/${slug}/favicon.ico`,
        appleTouchIcon: `/images/tenants/${slug}/apple-touch-icon.png`,
      },
      designTokens: {
        ...defaultDesignTokens,
        '--color-primary': palette.primary,
        '--color-primary-hover': lightenColor(palette.primary, 15),
        '--color-primary-foreground': isDarkColor(palette.primary) ? '#FFFFFF' : '#141210',
        '--color-secondary': palette.secondary,
        '--color-secondary-hover': lightenColor(palette.secondary, 15),
        '--color-secondary-foreground': isDarkColor(palette.secondary) ? '#FFFFFF' : '#141210',
        '--color-accent': palette.accent,
        '--color-accent-hover': lightenColor(palette.accent, 15),
        '--color-accent-foreground': isDarkColor(palette.accent) ? '#141210' : '#FFFFFF',
        '--color-background': '#FAFAFA',
        '--color-foreground': '#1B1B1B',
        '--color-muted': '#F5F5F5',
        '--color-muted-foreground': '#757575',
        '--color-border': '#E0E0E0',
        '--color-ring': palette.primary,
        '--bg-canvas': '#FAFAFA',
        '--bg-surface': '#FFFFFF',
        '--bg-elevated': '#FFFFFF',
        '--text-primary': '#1B1B1B',
        '--text-secondary': '#424242',
        '--text-muted': '#757575',
        '--text-inverse': '#FAFAFA',
        '--border-subtle': '#E0E0E0',
        '--border-emphasis': palette.primary,
        '--focus-ring': palette.primary,
      },
    },
    homepage: generateStarterHomepage(slug, name),
    menu: generateStarterMenu(slug, currency),
    contact: generateStarterContact(slug, name),
    reservations: generateStarterReservations(category),
    features: {
      gallery: true,
      digitalMenu: true,
      reservations: category !== 'cafe' && category !== 'bakery' && category !== 'food-truck',
      enquiryForm: true,
      whatsappContact: true,
      socialMediaLinks: true,
      commercialAttribution: true,
      demonstrationNotice: true,
    },
    seo: generateStarterSEO(slug, name),
  };
}

function generateStarterHomepage(slug: string, name: string) {
  const baseHref = `/s/${slug}`;

  return {
    hero: {
      eyebrow: 'New Restaurant · Bengaluru',
      headline: 'Discover ',
      headlineAccent: `${name}.`,
      subheadline: `A thoughtfully crafted ${name.toLowerCase()} experience. Fresh ingredients, warm hospitality, and memorable moments await.`,
      primaryCta: { label: 'Reserve a Table', href: `${baseHref}/reservations` },
      secondaryCta: { label: 'View Menu', href: `${baseHref}/menu` },
      hoursSummary: 'Tue – Sun · 12:00 PM – 10:00 PM',
      image: {
        src: `/images/tenants/${slug}/hero-main.jpg`,
        alt: `Exterior view of ${name} restaurant`,
        width: 1600,
        height: 1010,
        caption: 'Welcome to our space.',
      },
    },
    story: {
      eyebrow: 'Our Story',
      title: 'Good food, honest ingredients, genuine hospitality.',
      paragraphs: [
        `${name} was born from a simple belief: the best meals bring people together. We source locally, cook seasonally, and serve with care.`,
        'Every dish tells a story of the hands that grew, prepared, and plated it. We invite you to be part of that story.',
      ],
      pillars: [
        { title: 'Local First', detail: 'Partnering with nearby farms and producers for the freshest ingredients.' },
        { title: 'Seasonal Menu', detail: 'Our offerings change with the harvest — always fresh, always relevant.' },
        { title: 'Crafted Daily', detail: 'Made from scratch each morning — no shortcuts, no compromises.' },
      ],
      image: {
        src: `/images/tenants/${slug}/story-interior.jpg`,
        alt: `Interior dining space at ${name}`,
        width: 1600,
        height: 1224,
        caption: 'Our dining room — warm, welcoming, yours.',
      },
    },
    signatureDishesSection: {
      eyebrow: 'Signature Dishes',
      title: 'Chef\'s Recommendations',
      description: 'A taste of what defines us. Full menu with dietary labels and allergens available.',
      cta: { label: 'Explore Full Menu', href: `${baseHref}/menu` },
    },
    diningExperience: {
      eyebrow: 'Spaces',
      title: 'Designed for how you dine',
      description: 'Whether it\'s a quiet lunch or a celebration dinner, we have the perfect setting.',
      spaces: [
        {
          eyebrow: 'Lunch & Dinner · 12:00 – 22:00',
          title: 'Main Dining Room',
          description: 'Elegant yet comfortable seating for intimate meals and family gatherings.',
          serviceWindow: 'Tue – Sun · Lunch & Dinner',
          image: {
            src: `/images/tenants/${slug}/space-main-dining.jpg`,
            alt: `Main dining room at ${name}`,
            width: 1600,
            height: 1066,
          },
        },
        {
          eyebrow: 'Private Events · By Arrangement',
          title: 'Private Dining',
          description: 'A dedicated space for celebrations, business meals, and special occasions.',
          serviceWindow: 'By Arrangement',
          image: {
            src: `/images/tenants/${slug}/space-private-dining.jpg`,
            alt: `Private dining room at ${name}`,
            width: 1600,
            height: 1066,
          },
        },
      ],
    },
    galleryPreviewSection: {
      eyebrow: 'Gallery',
      title: 'Moments at Our Table',
      description: 'Food, atmosphere, and the details that make each visit special.',
      cta: { label: 'View Full Gallery', href: `${baseHref}/gallery` },
    },
    visitAndReserve: {
      eyebrow: 'Visit Us',
      title: 'We\'d love to host you',
      description: 'Find us in the heart of the city. Walk-ins welcome, reservations recommended for dinner.',
      hours: [
        { days: 'Tuesday – Thursday', hours: '12:00 PM – 10:00 PM', note: 'Last seating 9:00 PM' },
        { days: 'Friday – Saturday', hours: '12:00 PM – 11:00 PM', note: 'Last seating 10:00 PM' },
        { days: 'Sunday', hours: '11:00 AM – 9:00 PM', note: 'Sunday brunch from 11:00 AM' },
        { days: 'Monday', hours: 'Closed', note: 'Team rest & prep day' },
      ],
      contact: {
        addressLine1: '123 Restaurant Street',
        addressLine2: 'Neighborhood District, Bengaluru 560000',
        phoneDisplay: '+91 80 0000 0000',
        email: `reservations@${slug}.example`,
        demoDisclaimer: 'Fictional demonstration details — replace with real contact information.',
      },
      reservationNote: 'Reserve your table online or call us directly. Private dining available for groups of 8+.',
      reservationCta: { label: 'Reserve a Table', href: `${baseHref}/reservations` },
      enquiryCta: { label: 'Private Dining & Events', href: `${baseHref}/contact?category=private-dining` },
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

function generateStarterMenu(slug: string, currency: 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD') {
  return {
    currency,
    allergyDisclaimer: 'Dietary labels indicate ingredient profiles only. Please inform our staff of any allergies.',
    categories: [
      { id: 'cat-starters', slug: 'starters', name: 'Starters', description: 'Small plates to begin your meal.', displayOrder: 1, isVisible: true },
      { id: 'cat-mains', slug: 'mains', name: 'Main Courses', description: 'Hearty dishes crafted with care.', displayOrder: 2, isVisible: true },
      { id: 'cat-sides', slug: 'sides', name: 'Sides & Sharing', description: 'Perfect complements to any main.', displayOrder: 3, isVisible: true },
      { id: 'cat-desserts', slug: 'desserts', name: 'Desserts', description: 'Sweet endings to your meal.', displayOrder: 4, isVisible: true },
      { id: 'cat-drinks', slug: 'drinks', name: 'Beverages', description: 'Curated wines, cocktails, and non-alcoholic options.', displayOrder: 5, isVisible: true },
    ],
    items: [
      { id: 'item-1', categoryId: 'cat-starters', name: 'Seasonal Soup', description: 'Chef\'s daily creation with fresh market vegetables.', pricePaise: currency === 'INR' ? 35000 : 1200, dietaryTags: ['veg', 'gluten-free'], ingredients: ['seasonal vegetables', 'herbs', 'cream'], allergens: ['Dairy'], isAvailable: true, isFeatured: true, featuredPlacement: 'photographed', displayOrder: 1, image: { src: `/images/tenants/${slug}/item-soup.jpg`, alt: 'Seasonal soup', width: 1200, height: 1200 } },
      { id: 'item-2', categoryId: 'cat-starters', name: 'House Salad', description: 'Mixed greens, house vinaigrette, toasted nuts, shaved cheese.', pricePaise: currency === 'INR' ? 42000 : 1400, dietaryTags: ['veg', 'gluten-free'], ingredients: ['mixed greens', 'vinaigrette', 'nuts', 'cheese'], allergens: ['Tree Nuts', 'Dairy'], isAvailable: true, isFeatured: false, displayOrder: 2 },
      { id: 'item-3', categoryId: 'cat-mains', name: 'Signature Entrée', description: 'Our chef\'s signature dish — ask for today\'s preparation.', pricePaise: currency === 'INR' ? 85000 : 2800, dietaryTags: ['non-veg', 'gluten-free'], ingredients: ['protein of the day', 'seasonal vegetables', 'signature sauce'], allergens: [], isAvailable: true, isFeatured: true, featuredPlacement: 'photographed', displayOrder: 3, image: { src: `/images/tenants/${slug}/item-main.jpg`, alt: 'Signature main course', width: 1200, height: 1200 } },
      { id: 'item-4', categoryId: 'cat-mains', name: 'Vegetarian Main', description: 'Hearty plant-based centerpiece with grains and roasted vegetables.', pricePaise: currency === 'INR' ? 68000 : 2200, dietaryTags: ['veg', 'vegan', 'gluten-free'], ingredients: ['seasonal vegetables', 'grains', 'legumes', 'herbs'], allergens: [], isAvailable: true, isFeatured: false, displayOrder: 4 },
      { id: 'item-5', categoryId: 'cat-sides', name: 'Roasted Seasonal Vegetables', description: 'Market vegetables with herbs and olive oil.', pricePaise: currency === 'INR' ? 28000 : 900, dietaryTags: ['veg', 'vegan', 'gluten-free'], ingredients: ['seasonal vegetables', 'olive oil', 'herbs'], allergens: [], isAvailable: true, isFeatured: false, displayOrder: 5 },
      { id: 'item-6', categoryId: 'cat-sides', name: 'Heritage Grain Bread', description: 'Freshly baked with cultured butter.', pricePaise: currency === 'INR' ? 18000 : 600, dietaryTags: ['veg'], ingredients: ['heritage flour', 'butter', 'sea salt'], allergens: ['Gluten', 'Dairy'], isAvailable: true, isFeatured: false, displayOrder: 6 },
      { id: 'item-7', categoryId: 'cat-desserts', name: 'Seasonal Dessert', description: 'Chef\'s creation featuring peak-season fruit.', pricePaise: currency === 'INR' ? 38000 : 1200, dietaryTags: ['veg', 'gluten-free'], ingredients: ['seasonal fruit', 'cream', 'honey'], allergens: ['Dairy'], isAvailable: true, isFeatured: true, featuredPlacement: 'print-list', displayOrder: 7, image: { src: `/images/tenants/${slug}/item-dessert.jpg`, alt: 'Seasonal dessert', width: 1200, height: 1200 } },
      { id: 'item-8', categoryId: 'cat-drinks', name: 'House Wine Selection', description: 'Curated by the glass or bottle.', pricePaise: currency === 'INR' ? 45000 : 1500, dietaryTags: ['veg', 'vegan', 'gluten-free'], ingredients: ['wine'], allergens: ['Sulfites'], isAvailable: true, isFeatured: false, displayOrder: 8 },
    ],
  };
}

function generateStarterContact(slug: string, name: string) {
  return {
    phone: '+91 80 0000 0000',
    email: `reservations@${slug}.example`,
    whatsapp: 'https://wa.me/918000000000',
    address: {
      line1: '123 Restaurant Street',
      line2: 'Neighborhood District',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560000',
      country: 'India',
    },
    mapDestination: {
      name: `${name} (Demo Location)`,
      url: 'https://maps.google.com/?q=Bengaluru,+Karnataka',
    },
    socialLinks: [
      { platform: 'instagram', url: `https://instagram.com/${slug}`, label: 'Instagram', isVisible: true },
      { platform: 'facebook', url: `https://facebook.com/${slug}`, label: 'Facebook', isVisible: true },
      { platform: 'email', url: `mailto:reservations@${slug}.example`, label: 'Email', isVisible: true },
      { platform: 'phone', url: 'tel:+918000000000', label: 'Phone', isVisible: true },
    ],
    openingHours: [
      { days: 'Tuesday – Thursday', hours: '12:00 PM – 10:00 PM', note: 'Last seating 9:00 PM' },
      { days: 'Friday – Saturday', hours: '12:00 PM – 11:00 PM', note: 'Last seating 10:00 PM' },
      { days: 'Sunday', hours: '11:00 AM – 9:00 PM', note: 'Sunday brunch from 11:00 AM' },
      { days: 'Monday', hours: 'Closed', note: 'Team rest & prep day' },
    ],
  };
}

function generateStarterReservations(category: string) {
  const isCafe = category === 'cafe' || category === 'bakery' || category === 'food-truck';

  return {
    enabled: !isCafe,
    timezone: 'Asia/Kolkata',
    timezoneLabel: 'IST (UTC+05:30)',
    minGuests: 1,
    maxGuests: 8,
    largeGroupThreshold: 9,
    advanceBookingDays: 30,
    sameDayLeadMinutes: 60,
    closedWeekdays: [1], // Monday
    closureReasons: {
      1: 'Closed on Mondays for team rest and preparation.',
    },
    servicePeriods: [
      {
        id: 'lunch',
        label: 'Lunch Service',
        startMinutes: 12 * 60,
        endMinutes: 15 * 60,
        intervalMinutes: 30,
        daysOfWeek: [2, 3, 4, 5, 6, 0],
        note: 'À la carte lunch menu.',
      },
      {
        id: 'dinner',
        label: 'Dinner Service',
        startMinutes: 18 * 60 + 30,
        endMinutes: 22 * 60,
        intervalMinutes: 30,
        daysOfWeek: [2, 3, 4, 5, 6, 0],
        note: 'Full dinner menu with chef\'s specials.',
      },
    ],
    walkInNote: 'Walk-ins welcome at the bar. Reservations recommended for dining room.',
    integrationMode: 'demo',
  };
}

function generateStarterSEO(slug: string, name: string) {
  return {
    pageTitle: `${name} — Restaurant in Bengaluru`,
    pageDescription: `Experience ${name.toLowerCase()} in Bengaluru. Fresh ingredients, warm hospitality, memorable dining. Reserve a table or explore our menu.`,
    ogTitle: `${name} — Restaurant`,
    ogDescription: `Fresh ingredients, warm hospitality, memorable dining at ${name}.`,
    ogImage: `/images/tenants/${slug}/og-default.jpg`,
    ogType: 'website' as const,
    twitterCard: 'summary_large_image' as const,
    canonicalUrl: `https://${slug}.example.com/`,
    robotsIndex: false, // Default to not indexed for new tenants
    robotsFollow: false,
    photographyCredits: [
      {
        author: 'Placeholder Photographer',
        licenseName: 'CC0 1.0 (Placeholder - Replace with real credits)',
        licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
        sourceUrl: 'https://example.com/placeholder',
        images: [`/images/tenants/${slug}/hero-main.jpg`],
      },
    ],
  };
}

// ============================================================================
// Color Utilities
// ============================================================================

function lightenColor(hex: string, percent: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.floor((num >> 16) + (255 - (num >> 16)) * (percent / 100)));
  const g = Math.min(255, Math.floor(((num >> 8) & 0x00FF) + (255 - ((num >> 8) & 0x00FF)) * (percent / 100)));
  const b = Math.min(255, Math.floor((num & 0x0000FF) + (255 - (num & 0x0000FF)) * (percent / 100)));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0').toUpperCase()}`;
}

function isDarkColor(hex: string): boolean {
  const num = parseInt(hex.slice(1), 16);
  const r = (num >> 16) & 0xFF;
  const g = (num >> 8) & 0xFF;
  const b = num & 0xFF;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

// ============================================================================
// File Operations
// ============================================================================

async function ensureDir(path: string): Promise<void> {
  await fs.mkdir(path, { recursive: true });
}

async function writeConfigFile(config: RestaurantConfig, dryRun: boolean): Promise<void> {
  const configPath = join(PROJECT_ROOT, 'src', 'core', 'config', `tenant-${config.business.slug}.ts`);

  if (dryRun) {
    console.log('\n📄 Config file would be created at:');
    console.log(`   ${configPath}`);
    return;
  }

  const configContent = `import type { RestaurantConfig } from './restaurant-config';

/**
 * ${config.business.name} — Tenant Configuration
 * Generated by tenant:create CLI
 * DO NOT EDIT MANUALLY — Use the CLI to regenerate or modify via the configuration system.
 */

export const ${config.business.slug.replace(/-/g, '')}Config: RestaurantConfig = ${JSON.stringify(config, null, 2)};
`;

  await ensureDir(dirname(configPath));
  await fs.writeFile(configPath, configContent, 'utf-8');
  console.log(`✅ Created config: ${configPath}`);
}

async function createAssetDirectories(slug: string, dryRun: boolean): Promise<void> {
  const dirs = [
    join(PROJECT_ROOT, 'public', 'images', 'tenants', slug),
    join(PROJECT_ROOT, 'public', 'images', 'tenants', slug, 'menu'),
    join(PROJECT_ROOT, 'public', 'images', 'tenants', slug, 'gallery'),
    join(PROJECT_ROOT, 'public', 'images', 'tenants', slug, 'spaces'),
  ];

  for (const dir of dirs) {
    if (dryRun) {
      console.log(`📁 Would create directory: ${dir}`);
    } else {
      await ensureDir(dir);
      console.log(`📁 Created directory: ${dir}`);
    }
  }
}

async function createPlaceholderAssets(slug: string, dryRun: boolean): Promise<void> {
  // Create a simple placeholder SVG for logos
  const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <circle cx="100" cy="100" r="95" fill="#E0E0E0"/>
  <text x="100" y="115" font-family="Georgia, serif" font-size="24" fill="#666" text-anchor="middle">${slug.split('-').map(w => w[0].toUpperCase()).join('')}</text>
</svg>`;

  const files = [
    { path: join(PROJECT_ROOT, 'public', 'images', 'tenants', slug, 'logo-light.svg'), content: logoSvg },
    { path: join(PROJECT_ROOT, 'public', 'images', 'tenants', slug, 'logo-dark.svg'), content: logoSvg.replace('#E0E0E0', '#1A1A1A').replace('#666', '#CCC') },
    { path: join(PROJECT_ROOT, 'public', 'images', 'tenants', slug, 'logo-mark.svg'), content: logoSvg },
    { path: join(PROJECT_ROOT, 'public', 'images', 'tenants', slug, 'logo-primary.svg'), content: logoSvg },
    { path: join(PROJECT_ROOT, 'public', 'images', 'tenants', slug, 'logo-horizontal.svg'), content: logoSvg.replace('width="200" height="200"', 'width="400" height="100"').replace('font-size="24"', 'font-size="32"') },
  ];

  for (const file of files) {
    if (dryRun) {
      console.log(`📝 Would create placeholder: ${file.path}`);
    } else {
      await fs.writeFile(file.path, file.content, 'utf-8');
      console.log(`📝 Created placeholder: ${file.path}`);
    }
  }
}

// ============================================================================
// Main CLI Flow
// ============================================================================

async function main(): Promise<void> {
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║          BizFlow Restaurant Tenant Creator                   ║');
  console.log('╚══════════════════════════════════════════════════════════════╝\n');

  const args = parseArgs();

  // Check if slug already exists
  const existingConfigPath = join(PROJECT_ROOT, 'src', 'core', 'config', `tenant-${args.slug}.ts`);
  try {
    await fs.access(existingConfigPath);
    console.error(`❌ Error: Tenant "${args.slug}" already exists at ${existingConfigPath}`);
    console.error('   Use a different slug or remove the existing configuration first.');
    process.exit(1);
  } catch {
    // File doesn't exist, continue
  }

  // Validate slug format
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(args.slug)) {
    console.error('❌ Error: Slug must be lowercase alphanumeric with hyphens only (e.g., "my-restaurant")');
    process.exit(1);
  }

  // Interactive mode - prompt for missing values
  let name = args.name;
  let category = args.category || 'casual-dining';
  let currency = args.currency || 'INR';
  let timezone = args.timezone || 'Asia/Kolkata';

  if (args.interactive) {
    const readline = await import('readline/promises');
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

    if (!name) {
      name = await rl.question(`Restaurant name: `);
    }

    console.log('\nCategories: fine-dining, casual-dining, cafe, bakery, bar, food-truck, catering, cloud-kitchen, other');
    const catInput = await rl.question(`Category [${category}]: `);
    if (catInput) category = catInput as RestaurantConfig['business']['category'];

    const currInput = await rl.question(`Currency [${currency}]: `);
    if (currInput) currency = currInput as any;

    const tzInput = await rl.question(`Timezone [${timezone}]: `);
    if (tzInput) timezone = tzInput;

    rl.close();
  }

  if (!name) {
    name = args.slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }

  console.log('\n📋 Configuration Summary:');
  console.log(`   Slug:        ${args.slug}`);
  console.log(`   Name:        ${name}`);
  console.log(`   Category:    ${category}`);
  console.log(`   Currency:    ${currency}`);
  console.log(`   Timezone:    ${timezone}`);
  console.log(`   Dry Run:     ${args.dryRun ? 'Yes' : 'No'}`);

  if (!args.dryRun) {
    const confirm = await import('readline/promises').then(r => {
      const rl = r.createInterface({ input: process.stdin, output: process.stdout });
      return rl.question('\nProceed? [y/N]: ').then(ans => { rl.close(); return ans.toLowerCase() === 'y'; });
    });
    if (!confirm) {
      console.log('Cancelled.');
      process.exit(0);
    }
  }

  console.log('\n🔨 Generating configuration...\n');

  // Generate config
  const config = generateStarterConfig({
    slug: args.slug,
    name,
    category,
    currency,
    timezone,
  });

  // Validate config
  const validation = restaurantConfigSchema.safeParse(config);
  if (!validation.success) {
    console.error('❌ Generated config validation failed:');
    for (const issue of validation.error.issues) {
      console.error(`   ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
  }

  console.log('✅ Configuration validated\n');

  // Write config file
  await writeConfigFile(config, args.dryRun);

  // Create asset directories
  console.log('\n📁 Creating asset structure...\n');
  await createAssetDirectories(args.slug, args.dryRun);

  // Create placeholder assets
  console.log('\n📝 Creating placeholder assets...\n');
  await createPlaceholderAssets(args.slug, args.dryRun);

  // Next steps
  console.log('\n╔══════════════════════════════════════════════════════════════╗');
  console.log('║                        Next Steps                             ║');
  console.log('╚══════════════════════════════════════════════════════════════╝\n');

  console.log('1. Review and customize the generated configuration:');
  console.log(`   src/core/config/tenant-${args.slug}.ts`);
  console.log('');
  console.log('2. Replace placeholder assets with real brand assets:');
  console.log(`   public/images/tenants/${args.slug}/`);
  console.log('   - logo-light.svg, logo-dark.svg, logo-mark.svg');
  console.log('   - hero-main.jpg (1600x1010)');
  console.log('   - story-interior.jpg (1600x1224)');
  console.log('   - Menu item photos (1200x1200)');
  console.log('   - Space photos (1600x1066)');
  console.log('   - og-default.jpg (1200x630 for social sharing)');
  console.log('');
  console.log('3. Update the configuration with real data:');
  console.log('   - Business address, phone, email');
  console.log('   - Menu categories, items, prices');
  console.log('   - Opening hours');
  console.log('   - Reservation rules');
  console.log('   - Photography credits (with real licenses!)');
  console.log('');
  console.log('4. Register the tenant in src/core/config/tenant-registry.ts:');
  console.log('   - Import the config');
  console.log('   - Add to TENANT_REGISTRY');
  console.log('');
  console.log('5. Test locally:');
  console.log(`   npm run dev`);
  console.log(`   Visit http://localhost:3000/s/${args.slug}`);
  console.log('');
  console.log('6. Run validation:');
  console.log('   npm run typecheck');
  console.log('   npm run lint');
  console.log('   npm run test');
  console.log('');

  if (args.dryRun) {
    console.log('⚠️  This was a dry run — no files were created.');
  } else {
    console.log('✅ Tenant structure created successfully!');
  }
}

main().catch((error) => {
  console.error('❌ Error:', error);
  process.exit(1);
});