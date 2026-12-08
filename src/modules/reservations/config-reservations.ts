import { getRestaurantConfig } from '@/core/tenant/resolve-tenant';
import type { RestaurantReservationConfig, ServicePeriod } from './types';

/**
 * Extract reservation configuration from restaurant config
 */
function extractReservationConfig(config: ReturnType<typeof getRestaurantConfig>): RestaurantReservationConfig | null {
  if (!config || !config.reservations) {
    return null;
  }

  const { reservations, business } = config;

  return {
    businessSlug: business.slug,
    timezone: reservations.timezone,
    timezoneLabel: reservations.timezoneLabel,
    minGuests: reservations.minGuests,
    maxGuests: reservations.maxGuests,
    largeGroupThreshold: reservations.largeGroupThreshold,
    advanceBookingDays: reservations.advanceBookingDays,
    sameDayLeadMinutes: reservations.sameDayLeadMinutes,
    closedWeekdays: reservations.closedWeekdays,
    closureReasons: reservations.closureReasons,
    servicePeriods: reservations.servicePeriods,
    walkInNote: reservations.walkInNote || '',
    integrationMode: reservations.integrationMode,
    webhookUrl: reservations.webhookUrl,
  };
}

/**
 * Get restaurant reservation config from new config system
 */
export function getRestaurantReservationConfigFromConfig(slug: string): RestaurantReservationConfig | null {
  const config = getRestaurantConfig(slug);
  return extractReservationConfig(config);
}