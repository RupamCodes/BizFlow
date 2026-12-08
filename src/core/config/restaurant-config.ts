import { z } from 'zod';

/**
 * Comprehensive restaurant configuration schema for multi-tenant BizFlow platform.
 * All restaurant-specific data is validated through this schema before rendering.
 * Designed to map cleanly to PostgreSQL tables in Phase 05.
 */

// ============================================================================
// Design Token Validation
// ============================================================================

const hexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid 6-digit hex code (e.g., #D99532)');

const cssVariableNameSchema = z
  .string()
  .regex(/^--[\w-]+$/, 'CSS variable name must start with -- and contain only word characters and hyphens');

export const designTokenSchema = z.object({
  // Color tokens (all validated as hex)
  '--color-primary': hexColorSchema,
  '--color-primary-hover': hexColorSchema,
  '--color-primary-foreground': hexColorSchema,
  '--color-secondary': hexColorSchema,
  '--color-secondary-hover': hexColorSchema,
  '--color-secondary-foreground': hexColorSchema,
  '--color-accent': hexColorSchema,
  '--color-accent-hover': hexColorSchema,
  '--color-accent-foreground': hexColorSchema,
  '--color-background': hexColorSchema,
  '--color-foreground': hexColorSchema,
  '--color-muted': hexColorSchema,
  '--color-muted-foreground': hexColorSchema,
  '--color-border': hexColorSchema,
  '--color-ring': hexColorSchema,
  '--color-card': hexColorSchema,
  '--color-card-foreground': hexColorSchema,
  '--color-popover': hexColorSchema,
  '--color-popover-foreground': hexColorSchema,
  '--color-success': hexColorSchema,
  '--color-warning': hexColorSchema,
  '--color-error': hexColorSchema,
  '--color-info': hexColorSchema,
  // Semantic color aliases for components
  '--bg-canvas': hexColorSchema,
  '--bg-surface': hexColorSchema,
  '--bg-elevated': hexColorSchema,
  '--text-primary': hexColorSchema,
  '--text-secondary': hexColorSchema,
  '--text-muted': hexColorSchema,
  '--text-inverse': hexColorSchema,
  '--border-subtle': hexColorSchema,
  '--border-emphasis': hexColorSchema,
  '--focus-ring': hexColorSchema,
  // Typography tokens
  '--font-display': z.string().min(1, 'Display font family is required'),
  '--font-body': z.string().min(1, 'Body font family is required'),
  '--font-mono': z.string().min(1, 'Mono font family is required'),
  // Spacing tokens (validated as positive numbers with optional unit)
  '--space-xs': z.string().regex(/^\d+(\.\d+)?(px|rem|em)$/, 'Must be a valid CSS length'),
  '--space-sm': z.string().regex(/^\d+(\.\d+)?(px|rem|em)$/, 'Must be a valid CSS length'),
  '--space-md': z.string().regex(/^\d+(\.\d+)?(px|rem|em)$/, 'Must be a valid CSS length'),
  '--space-lg': z.string().regex(/^\d+(\.\d+)?(px|rem|em)$/, 'Must be a valid CSS length'),
  '--space-xl': z.string().regex(/^\d+(\.\d+)?(px|rem|em)$/, 'Must be a valid CSS length'),
  '--space-2xl': z.string().regex(/^\d+(\.\d+)?(px|rem|em)$/, 'Must be a valid CSS length'),
  // Border radius tokens
  '--radius-sm': z.string().regex(/^\d+(\.\d+)?(px|rem|em)$/, 'Must be a valid CSS length'),
  '--radius-md': z.string().regex(/^\d+(\.\d+)?(px|rem|em)$/, 'Must be a valid CSS length'),
  '--radius-lg': z.string().regex(/^\d+(\.\d+)?(px|rem|em)$/, 'Must be a valid CSS length'),
  '--radius-full': z.string().regex(/^\d+(\.\d+)?(px|rem|em)$/, 'Must be a valid CSS length'),
  // Shadow tokens
  '--shadow-sm': z.string().min(1, 'Shadow token is required'),
  '--shadow-md': z.string().min(1, 'Shadow token is required'),
  '--shadow-lg': z.string().min(1, 'Shadow token is required'),
  '--shadow-overlay': z.string().min(1, 'Shadow token is required'),
  // Transition/easing tokens
  '--ease-editorial': z.string().min(1, 'Easing token is required'),
  '--ease-spring': z.string().min(1, 'Easing token is required'),
  // Container tokens
  '--container-editorial': z.string().min(1, 'Container token is required'),
  '--container-narrow': z.string().min(1, 'Container token is required'),
  '--container-wide': z.string().min(1, 'Container token is required'),
});

export type DesignTokens = z.infer<typeof designTokenSchema>;

// ============================================================================
// Business Identity
// ============================================================================

export const businessIdentitySchema = z.object({
  slug: z
    .string()
    .min(2, 'Slug must be at least 2 characters')
    .max(64, 'Slug must be 64 characters or fewer')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens only'),
  name: z.string().min(1, 'Restaurant name is required').max(100, 'Name must be 100 characters or fewer'),
  tagline: z.string().max(160, 'Tagline must be 160 characters or fewer').optional().default(''),
  description: z.string().max(500, 'Description must be 500 characters or fewer').optional().default(''),
  logo: z.object({
    light: z.string().refine(
      (val) => !val || val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
      { message: 'Light logo must be a valid URL, relative path (/...), or data URI' }
    ).optional(),
    dark: z.string().refine(
      (val) => !val || val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
      { message: 'Dark logo must be a valid URL, relative path (/...), or data URI' }
    ).optional(),
    markOnly: z.string().refine(
      (val) => !val || val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
      { message: 'Mark-only logo must be a valid URL, relative path (/...), or data URI' }
    ).optional(),
  }).optional(),
  favicon: z.string().refine(
    (val) => !val || val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
    { message: 'Favicon must be a valid URL, relative path (/...), or data URI' }
  ).optional(),
  category: z.enum([
    'fine-dining',
    'casual-dining',
    'cafe',
    'bakery',
    'bar',
    'food-truck',
    'catering',
    'cloud-kitchen',
    'other',
  ]).default('casual-dining'),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD']).default('INR'),
  timezone: z.string().min(1, 'Timezone is required').default('Asia/Kolkata'),
  address: z.object({
    line1: z.string().min(1, 'Address line 1 is required').max(200),
    line2: z.string().max(200).optional(),
    city: z.string().min(1, 'City is required').max(100),
    state: z.string().max(100).optional(),
    postalCode: z.string().max(20).optional(),
    country: z.string().min(1, 'Country is required').max(100).default('India'),
  }),
  establishedYear: z.number().int().min(1800).max(new Date().getFullYear()).optional(),
  isDemo: z.boolean().default(false),
  demoNotice: z.string().max(300).optional(),
});

export type BusinessIdentity = z.infer<typeof businessIdentitySchema>;

// ============================================================================
// Brand Identity (Design System)
// ============================================================================

export const brandIdentitySchema = z.object({
  // Primary brand colors
  primaryColor: hexColorSchema.describe('Primary brand color (used for CTAs, accents)'),
  primaryColorHover: hexColorSchema.describe('Primary color hover state'),
  primaryColorForeground: hexColorSchema.describe('Text color on primary background'),
  secondaryColor: hexColorSchema.describe('Secondary brand color'),
  secondaryColorHover: hexColorSchema.describe('Secondary color hover state'),
  secondaryColorForeground: hexColorSchema.describe('Text color on secondary background'),
  accentColor: hexColorSchema.describe('Accent color for highlights'),
  accentColorHover: hexColorSchema.describe('Accent color hover state'),
  accentColorForeground: hexColorSchema.describe('Text color on accent background'),
  // Background and text colors
  backgroundColor: hexColorSchema.describe('Main page background color'),
  surfaceColor: hexColorSchema.describe('Card/surface background color'),
  elevatedSurfaceColor: hexColorSchema.describe('Elevated surface (modals, dropdowns)'),
  textPrimaryColor: hexColorSchema.describe('Primary text color'),
  textSecondaryColor: hexColorSchema.describe('Secondary text color'),
  textMutedColor: hexColorSchema.describe('Muted text color'),
  textInverseColor: hexColorSchema.describe('Text color on dark backgrounds'),
  borderSubtleColor: hexColorSchema.describe('Subtle border color'),
  borderEmphasisColor: hexColorSchema.describe('Emphasis border color'),
  // Typography
  fontDisplay: z.string().min(1, 'Display font family is required').describe('Headline font family'),
  fontBody: z.string().min(1, 'Body font family is required').describe('Body text font family'),
  fontMono: z.string().min(1, 'Mono font family is required').describe('Monospace font family'),
  // Logo variants
  logo: z.object({
    primary: z.string().refine(
      (val) => val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
      { message: 'Primary logo must be a valid URL, relative path (/...), or data URI' }
    ).describe('Full logo with wordmark'),
    markOnly: z.string().refine(
      (val) => val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
      { message: 'Mark-only logo must be a valid URL, relative path (/...), or data URI' }
    ).optional().describe('Icon/mark only'),
    horizontal: z.string().refine(
      (val) => val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
      { message: 'Horizontal logo must be a valid URL, relative path (/...), or data URI' }
    ).optional().describe('Horizontal layout'),
    favicon: z.string().refine(
      (val) => val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
      { message: 'Favicon must be a valid URL, relative path (/...), or data URI' }
    ).optional().describe('Browser favicon (32x32)'),
    appleTouchIcon: z.string().refine(
      (val) => val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
      { message: 'Apple touch icon must be a valid URL, relative path (/...), or data URI' }
    ).optional().describe('iOS home screen icon (180x180)'),
  }),
  // Design tokens (merged with defaults)
  designTokens: designTokenSchema.partial().optional(),
});

export type BrandIdentity = z.infer<typeof brandIdentitySchema>;

// ============================================================================
// Homepage Content
// ============================================================================

const mediaItemSchema = z.object({
  src: z.string().min(1, 'Image source is required').refine(
    (val) => {
      // Accept absolute URLs, relative paths starting with /, or data URIs
      try {
        new URL(val);
        return true;
      } catch {
        return val.startsWith('/') || val.startsWith('data:');
      }
    },
    { message: 'Image source must be a valid URL, relative path (/...), or data URI' }
  ),
  alt: z.string().min(1, 'Alt text is required').max(200, 'Alt text must be 200 characters or fewer'),
  width: z.number().int().positive('Width must be a positive integer'),
  height: z.number().int().positive('Height must be a positive integer'),
  caption: z.string().max(300, 'Caption must be 300 characters or fewer').optional(),
});

const ctaSchema = z.object({
  label: z.string().min(1, 'CTA label is required').max(50, 'CTA label must be 50 characters or fewer'),
  href: z.string().min(1, 'CTA href is required').max(200, 'CTA href must be 200 characters or fewer'),
});

const storyPillarSchema = z.object({
  title: z.string().min(1, 'Pillar title is required').max(60, 'Title must be 60 characters or fewer'),
  detail: z.string().min(1, 'Pillar detail is required').max(200, 'Detail must be 200 characters or fewer'),
});

const diningExperienceSpaceSchema = z.object({
  eyebrow: z.string().max(60, 'Eyebrow must be 60 characters or fewer'),
  title: z.string().min(1, 'Space title is required').max(80, 'Title must be 80 characters or fewer'),
  description: z.string().min(1, 'Space description is required').max(300, 'Description must be 300 characters or fewer'),
  serviceWindow: z.string().max(80, 'Service window must be 80 characters or fewer'),
  image: mediaItemSchema,
});

const openingHourRowSchema = z.object({
  days: z.string().min(1, 'Days is required').max(50, 'Days must be 50 characters or fewer'),
  hours: z.string().min(1, 'Hours is required').max(50, 'Hours must be 50 characters or fewer'),
  note: z.string().max(100, 'Note must be 100 characters or fewer').optional(),
});

const visitAndReserveContactSchema = z.object({
  addressLine1: z.string().min(1, 'Address line 1 is required').max(200),
  addressLine2: z.string().max(200).optional(),
  phoneDisplay: z.string().min(1, 'Phone display is required').max(60, 'Phone must be 60 characters or fewer'),
  email: z.string().email('Email must be valid').max(160, 'Email must be 160 characters or fewer'),
  demoDisclaimer: z.string().max(300, 'Demo disclaimer must be 300 characters or fewer').optional(),
});

const sectionVisibilitySchema = z.object({
  hero: z.boolean().default(true),
  story: z.boolean().default(true),
  signatureDishes: z.boolean().default(true),
  diningExperience: z.boolean().default(true),
  galleryPreview: z.boolean().default(true),
  visitAndReserve: z.boolean().default(true),
});

export const homepageContentSchema = z.object({
  hero: z.object({
    eyebrow: z.string().max(60, 'Eyebrow must be 60 characters or fewer').optional(),
    headline: z.string().min(1, 'Headline is required').max(120, 'Headline must be 120 characters or fewer'),
    headlineAccent: z.string().min(1, 'Headline accent is required').max(120, 'Headline accent must be 120 characters or fewer'),
    subheadline: z.string().min(1, 'Subheadline is required').max(300, 'Subheadline must be 300 characters or fewer'),
    primaryCta: ctaSchema,
    secondaryCta: ctaSchema,
    hoursSummary: z.string().max(100, 'Hours summary must be 100 characters or fewer'),
    image: mediaItemSchema,
  }),
  story: z.object({
    eyebrow: z.string().max(60, 'Eyebrow must be 60 characters or fewer').optional(),
    title: z.string().min(1, 'Story title is required').max(120, 'Title must be 120 characters or fewer'),
    paragraphs: z.array(z.string().min(1).max(500)).min(1, 'At least one paragraph required').max(5, 'Maximum 5 paragraphs'),
    pillars: z.array(storyPillarSchema).min(1, 'At least one pillar required').max(6, 'Maximum 6 pillars'),
    image: mediaItemSchema,
  }),
  signatureDishesSection: z.object({
    eyebrow: z.string().max(60, 'Eyebrow must be 60 characters or fewer').optional(),
    title: z.string().min(1, 'Title is required').max(120, 'Title must be 120 characters or fewer'),
    description: z.string().min(1, 'Description is required').max(300, 'Description must be 300 characters or fewer'),
    cta: ctaSchema,
  }),
  diningExperience: z.object({
    eyebrow: z.string().max(60, 'Eyebrow must be 60 characters or fewer').optional(),
    title: z.string().min(1, 'Title is required').max(120, 'Title must be 120 characters or fewer'),
    description: z.string().min(1, 'Description is required').max(300, 'Description must be 300 characters or fewer'),
    spaces: z.array(diningExperienceSpaceSchema).min(2).max(2),
  }),
  galleryPreviewSection: z.object({
    eyebrow: z.string().max(60, 'Eyebrow must be 60 characters or fewer').optional(),
    title: z.string().min(1, 'Title is required').max(120, 'Title must be 120 characters or fewer'),
    description: z.string().min(1, 'Description is required').max(300, 'Description must be 300 characters or fewer'),
    cta: ctaSchema,
  }),
  visitAndReserve: z.object({
    eyebrow: z.string().max(60, 'Eyebrow must be 60 characters or fewer').optional(),
    title: z.string().min(1, 'Title is required').max(120, 'Title must be 120 characters or fewer'),
    description: z.string().min(1, 'Description is required').max(300, 'Description must be 300 characters or fewer'),
    hours: z.array(openingHourRowSchema).min(1, 'At least one opening hour row required').max(14),
    contact: visitAndReserveContactSchema,
    reservationNote: z.string().max(500, 'Reservation note must be 500 characters or fewer'),
    reservationCta: ctaSchema,
    enquiryCta: ctaSchema,
  }),
  visibility: sectionVisibilitySchema,
});

export type HomepageContent = z.infer<typeof homepageContentSchema>;

// ============================================================================
// Digital Menu
// ============================================================================

export const dietaryTagSchema = z.enum(['veg', 'non-veg', 'vegan', 'jain', 'gluten-free']);

export const menuCategorySchema = z.object({
  id: z.string().min(1, 'Category ID is required').max(64, 'ID must be 64 characters or fewer'),
  slug: z.string().min(1, 'Category slug is required').max(64, 'Slug must be 64 characters or fewer')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens only'),
  name: z.string().min(1, 'Category name is required').max(80, 'Name must be 80 characters or fewer'),
  description: z.string().max(300, 'Description must be 300 characters or fewer').optional(),
  displayOrder: z.number().int().nonnegative('Display order must be non-negative'),
  isVisible: z.boolean().default(true),
});

export const menuItemSchema = z.object({
  id: z.string().min(1, 'Item ID is required').max(64, 'ID must be 64 characters or fewer'),
  categoryId: z.string().min(1, 'Category ID is required').max(64, 'Category ID must be 64 characters or fewer'),
  name: z.string().min(1, 'Item name is required').max(120, 'Name must be 120 characters or fewer'),
  description: z.string().min(1, 'Description is required').max(500, 'Description must be 500 characters or fewer'),
  pricePaise: z.number().int().positive('Price must be a positive integer in paise/cents'),
  dietaryTags: z.array(dietaryTagSchema).default([]),
  ingredients: z.array(z.string().min(1).max(60)).max(20, 'Maximum 20 ingredients').default([]),
  allergens: z.array(z.string().min(1).max(60)).max(15, 'Maximum 15 allergens').default([]).optional(),
  notes: z.string().max(500, 'Notes must be 500 characters or fewer').optional(),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  featuredPlacement: z.enum(['photographed', 'print-list']).optional(),
  displayOrder: z.number().int().nonnegative('Display order must be non-negative'),
  image: mediaItemSchema.optional(),
});

export const menuConfigSchema = z.object({
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD']).default('INR'),
  allergyDisclaimer: z.string().min(1, 'Allergy disclaimer is required').max(1000),
  categories: z.array(menuCategorySchema).min(1, 'At least one category required'),
  items: z.array(menuItemSchema).min(1, 'At least one menu item required'),
}).refine(
  (data) => {
    // Validate all category IDs referenced by items exist
    const categoryIds = new Set(data.categories.map(c => c.id));
    return data.items.every(item => categoryIds.has(item.categoryId));
  },
  { message: 'All menu items must reference valid category IDs', path: ['items'] }
).refine(
  (data) => {
    // Validate no duplicate item IDs
    const itemIds = data.items.map(i => i.id);
    return new Set(itemIds).size === itemIds.length;
  },
  { message: 'Menu item IDs must be unique', path: ['items'] }
).refine(
  (data) => {
    // Validate no duplicate category IDs
    const categoryIds = data.categories.map(c => c.id);
    return new Set(categoryIds).size === categoryIds.length;
  },
  { message: 'Category IDs must be unique', path: ['categories'] }
).refine(
  (data) => {
    // Validate no duplicate category slugs
    const categorySlugs = data.categories.map(c => c.slug);
    return new Set(categorySlugs).size === categorySlugs.length;
  },
  { message: 'Category slugs must be unique', path: ['categories'] }
);

export type MenuConfig = z.infer<typeof menuConfigSchema>;

// ============================================================================
// Contact Information
// ============================================================================

const socialLinkSchema = z.object({
  platform: z.enum(['instagram', 'facebook', 'twitter', 'linkedin', 'youtube', 'tiktok', 'whatsapp', 'email', 'phone']),
  url: z.string().url('Must be a valid URL').refine(
    (url) => {
      // Prevent unsafe URL schemes
      const unsafeSchemes = ['javascript:', 'data:', 'vbscript:', 'file:'];
      return !unsafeSchemes.some(scheme => url.toLowerCase().startsWith(scheme));
    },
    { message: 'Unsafe URL scheme detected' }
  ),
  label: z.string().max(60, 'Label must be 60 characters or fewer').optional(),
  isVisible: z.boolean().default(true),
});

export const contactConfigSchema = z.object({
  phone: z.string().min(1, 'Phone is required').max(30, 'Phone must be 30 characters or fewer'),
  email: z.string().email('Email must be valid').max(160, 'Email must be 160 characters or fewer'),
  whatsapp: z.string().refine(
    (val) => !val || val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
    { message: 'WhatsApp must be a valid URL, relative path (/...), or data URI' }
  ).optional()
    .refine(
      (url) => !url || url.startsWith('https://wa.me/') || url.startsWith('https://api.whatsapp.com/'),
      { message: 'WhatsApp URL must use wa.me or api.whatsapp.com domain' }
    ),
  address: z.object({
    line1: z.string().min(1, 'Address line 1 is required').max(200),
    line2: z.string().max(200).optional(),
    city: z.string().min(1, 'City is required').max(100),
    state: z.string().max(100).optional(),
    postalCode: z.string().max(20).optional(),
    country: z.string().min(1, 'Country is required').max(100),
  }),
  mapDestination: z.object({
    name: z.string().min(1, 'Map destination name is required').max(100),
    url: z.string().refine(
      (val) => !val || val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
      { message: 'Map URL must be a valid URL, relative path (/...), or data URI' }
    ).optional()
      .refine(
        (url) => {
          if (!url) return true;
          try {
            const allowedDomains = ['maps.google.com', 'goo.gl', 'maps.apple.com', 'openstreetmap.org'];
            const hostname = new URL(url).hostname;
            return allowedDomains.some(d => hostname.includes(d));
          } catch {
            return false;
          }
        },
        { message: 'Map URL must use a supported mapping service' }
      ),
  }).optional(),
  socialLinks: z.array(socialLinkSchema).max(10, 'Maximum 10 social links').default([]),
  openingHours: z.array(openingHourRowSchema).min(1, 'At least one opening hour required').max(14),
});

export type ContactConfig = z.infer<typeof contactConfigSchema>;

// ============================================================================
// Reservation Configuration
// ============================================================================

const servicePeriodSchema = z.object({
  id: z.enum(['morning-coffee-tiffin', 'breakfast', 'brunch', 'lunch', 'afternoon', 'dinner', 'late-night', 'custom']),
  label: z.string().min(1, 'Label is required').max(60, 'Label must be 60 characters or fewer'),
  startMinutes: z.number().int().min(0).max(23 * 60 + 59, 'Start must be valid minutes since midnight'),
  endMinutes: z.number().int().min(0).max(23 * 60 + 59, 'End must be valid minutes since midnight'),
  intervalMinutes: z.number().int().positive('Interval must be positive').max(120, 'Interval too large'),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1, 'At least one day required'),
  note: z.string().max(200, 'Note must be 200 characters or fewer').optional(),
}).refine(
  (data) => data.endMinutes > data.startMinutes,
  { message: 'End time must be after start time', path: ['endMinutes'] }
);

export const reservationConfigSchema = z.object({
  enabled: z.boolean().default(true),
  timezone: z.string().min(1, 'Timezone is required').default('Asia/Kolkata'),
  timezoneLabel: z.string().max(30, 'Timezone label must be 30 characters or fewer').default('IST (UTC+05:30)'),
  minGuests: z.number().int().positive('Minimum guests must be positive').default(1),
  maxGuests: z.number().int().positive('Maximum guests must be positive').default(8),
  largeGroupThreshold: z.number().int().positive('Large group threshold must be positive').default(9),
  advanceBookingDays: z.number().int().positive('Advance booking days must be positive').max(365).default(30),
  sameDayLeadMinutes: z.number().int().nonnegative('Same day lead must be non-negative').default(60),
  closedWeekdays: z.array(z.number().int().min(0).max(6)).default([]),
  closureReasons: z.record(z.number().int().min(0).max(6), z.string().max(200)).default({}),
  servicePeriods: z.array(servicePeriodSchema).min(1, 'At least one service period required'),
  walkInNote: z.string().max(500, 'Walk-in note must be 500 characters or fewer').optional(),
  integrationMode: z.enum(['demo', 'email', 'webhook', 'api', 'widget']).default('demo'),
  webhookUrl: z.string().url('Webhook URL must be valid').optional(),
}).refine(
  (data) => data.maxGuests >= data.minGuests,
  { message: 'Max guests must be >= min guests', path: ['maxGuests'] }
).refine(
  (data) => data.largeGroupThreshold > data.maxGuests,
  { message: 'Large group threshold must be > max guests', path: ['largeGroupThreshold'] }
);

export type ReservationConfig = z.infer<typeof reservationConfigSchema>;

// ============================================================================
// Feature Switches
// ============================================================================

export const featureSwitchesSchema = z.object({
  gallery: z.boolean().default(true),
  digitalMenu: z.boolean().default(true),
  reservations: z.boolean().default(true),
  enquiryForm: z.boolean().default(true),
  whatsappContact: z.boolean().default(true),
  socialMediaLinks: z.boolean().default(true),
  commercialAttribution: z.boolean().default(true),
  demonstrationNotice: z.boolean().default(false),
});

export type FeatureSwitches = z.infer<typeof featureSwitchesSchema>;

// ============================================================================
// SEO & Media Configuration
// ============================================================================

export const seoConfigSchema = z.object({
  pageTitle: z.string().min(1, 'Page title is required').max(70, 'Page title must be 70 characters or fewer'),
  pageDescription: z.string().min(1, 'Page description is required').max(160, 'Description must be 160 characters or fewer'),
  ogTitle: z.string().max(70, 'OG title must be 70 characters or fewer').optional(),
  ogDescription: z.string().max(160, 'OG description must be 160 characters or fewer').optional(),
  ogImage: z.string().refine(
    (val) => !val || val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
    { message: 'OG image must be a valid URL, relative path (/...), or data URI' }
  ).optional(),
  ogType: z.enum(['website', 'article', 'profile']).default('website'),
  twitterCard: z.enum(['summary', 'summary_large_image']).default('summary_large_image'),
  canonicalUrl: z.string().refine(
    (val) => !val || val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
    { message: 'Canonical URL must be a valid URL, relative path (/...), or data URI' }
  ).optional(),
  robotsIndex: z.boolean().default(true),
  robotsFollow: z.boolean().default(true),
  photographyCredits: z.array(z.object({
    author: z.string().min(1, 'Author is required').max(100),
    licenseName: z.string().min(1, 'License name is required').max(100),
    licenseUrl: z.string().refine(
      (val) => val.startsWith('http'),
      { message: 'License URL must be a valid HTTP/HTTPS URL' }
    ),
    sourceUrl: z.string().refine(
      (val) => val.startsWith('http'),
      { message: 'Source URL must be a valid HTTP/HTTPS URL' }
    ),
    modificationNote: z.string().optional(),
    images: z.array(z.string().refine(
      (val) => val.startsWith('http') || val.startsWith('/') || val.startsWith('data:'),
      { message: 'Image must be a valid URL, relative path (/...), or data URI' }
    )).default([]),
  })).default([]),
});

export type SeoConfig = z.infer<typeof seoConfigSchema>;

// ============================================================================
// Complete Restaurant Configuration
// ============================================================================

export const restaurantConfigSchema = z.object({
  business: businessIdentitySchema,
  brand: brandIdentitySchema,
  homepage: homepageContentSchema,
  menu: menuConfigSchema,
  contact: contactConfigSchema,
  reservations: reservationConfigSchema,
  features: featureSwitchesSchema,
  seo: seoConfigSchema,
});

export type RestaurantConfig = z.infer<typeof restaurantConfigSchema>;

// ============================================================================
// Configuration Registry
// ============================================================================

export interface RestaurantConfigRegistry {
  [slug: string]: RestaurantConfig;
}

export const RESTAURANT_CONFIG_VERSION = '1.0.0';