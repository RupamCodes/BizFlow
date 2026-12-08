import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';
import { getRestaurantReservationConfigFromConfig } from './config-reservations';
import type { RestaurantReservationConfig } from './types';

/**
 * Reservation configuration registry.
 * Uses the new validated configuration system as primary source,
 * with fallback to legacy demo config for backward compatibility.
 */

// Legacy demo config for backward compatibility
const SAFFRON_AND_SALT_RESERVATION_CONFIG: RestaurantReservationConfig = {
  businessSlug: 'saffron-and-salt',
  timezone: 'Asia/Kolkata',
  timezoneLabel: 'IST (UTC+05:30)',
  minGuests: 1,
  maxGuests: 8,
  largeGroupThreshold: 9,
  advanceBookingDays: 30,
  sameDayLeadMinutes: 60,
  closedWeekdays: [1], // Monday closed
  closureReasons: {
    1: 'Closed on Mondays for kitchen rest and weekly spice roasting.',
  },
  servicePeriods: [
    {
      id: 'morning-coffee-tiffin',
      label: 'Morning Tiffin & Coffee Counter',
      startMinutes: 9 * 60, // 09:00 AM
      endMinutes: 11 * 60 + 30, // 11:30 AM
      intervalMinutes: 30,
      daysOfWeek: [2, 3, 4, 5],
      note: 'Filter kaapi, single-estate espresso, and plated breakfast.',
    },
    {
      id: 'morning-coffee-tiffin',
      label: 'Morning Tiffin & Coffee Counter',
      startMinutes: 8 * 60 + 30, // 08:30 AM (Sat–Sun)
      endMinutes: 11 * 60 + 30, // 11:30 AM
      intervalMinutes: 30,
      daysOfWeek: [0, 6],
      note: 'Weekend tiffin service from 08:30 AM.',
    },
    {
      id: 'lunch',
      label: 'Lunch Dining Room',
      startMinutes: 12 * 60, // 12:00 PM
      endMinutes: 15 * 60, // 03:00 PM
      intervalMinutes: 30,
      daysOfWeek: [2, 3, 4, 5],
      note: 'Regional thalis, coastal grills, and à la carte kitchen.',
    },
    {
      id: 'lunch',
      label: 'Lunch Dining Room',
      startMinutes: 12 * 60, // 12:00 PM
      endMinutes: 15 * 60 + 30, // 03:30 PM (Sat–Sun)
      intervalMinutes: 30,
      daysOfWeek: [0, 6],
      note: 'Extended weekend lunch seating.',
    },
    {
      id: 'dinner',
      label: 'Evening Dining Room',
      startMinutes: 18 * 60 + 30, // 06:30 PM
      endMinutes: 22 * 60, // 10:00 PM last seating (closes 11:00 PM)
      intervalMinutes: 30,
      daysOfWeek: [2, 3, 4, 5],
      note: 'Lamp-lit courtyard dinner service.',
    },
    {
      id: 'dinner',
      label: 'Evening Dining Room',
      startMinutes: 18 * 60 + 30, // 06:30 PM
      endMinutes: 22 * 60 + 30, // 10:30 PM last seating (closes 11:30 PM)
      intervalMinutes: 30,
      daysOfWeek: [0, 6],
      note: 'Extended weekend evening service.',
    },
  ],
  walkInNote:
    'The Specialty Coffee Bar welcomes walk-in guests all afternoon (15:30–18:30 IST) without advance table requests.',
  integrationMode: 'demo',
  webhookUrl: undefined,
};

const DEMO_RESERVATION_CONFIGS: Readonly<Record<string, RestaurantReservationConfig>> = {
  'saffron-and-salt': SAFFRON_AND_SALT_RESERVATION_CONFIG,
};

export function getRestaurantReservationConfig(
  slug: string
): RestaurantReservationConfig | null {
  const tenant = resolveTenantBySlug(slug);
  if (!tenant) {
    return null;
  }

  // Try new config system first
  const configReservation = getRestaurantReservationConfigFromConfig(slug);
  if (configReservation) {
    return configReservation;
  }

  // Fallback to legacy demo data
  return DEMO_RESERVATION_CONFIGS[tenant.slug] ?? null;
}