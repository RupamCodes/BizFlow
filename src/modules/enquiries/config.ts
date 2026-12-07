import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';
import type { RestaurantEnquiryConfig } from './types';

const SAFFRON_AND_SALT_ENQUIRY_CONFIG: RestaurantEnquiryConfig = {
  businessSlug: 'saffron-and-salt',
  timezone: 'Asia/Kolkata',
  timezoneLabel: 'IST (UTC+05:30)',
  minEventGuests: 2,
  maxEventGuests: 120,
  eventHorizonDays: 365,
  privateDiningHighlights: [
    'Semi-private Courtyard tables accommodate 9–24 guests with family-style coastal sharing menus.',
    'Full-evening private dining buyouts support up to 48 seated guests with bespoke coffee and zero-proof pairings.',
    'Dietary profiles (Vegetarian, Vegan, Jain, Gluten-Free) are coordinated ahead with the kitchen.',
  ],
};

const DEMO_ENQUIRY_CONFIGS: Readonly<Record<string, RestaurantEnquiryConfig>> = {
  'saffron-and-salt': SAFFRON_AND_SALT_ENQUIRY_CONFIG,
};

export function getRestaurantEnquiryConfig(slug: string): RestaurantEnquiryConfig | null {
  const tenant = resolveTenantBySlug(slug);
  if (!tenant) {
    return null;
  }

  return DEMO_ENQUIRY_CONFIGS[tenant.slug] ?? null;
}
