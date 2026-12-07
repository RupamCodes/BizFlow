import { createEphemeralDemoReference } from '@/lib/demo-reference';
import { validateReservationRequest } from './schema';
import { formatRestaurantDateDisplay, formatTime24To12 } from './timezone';
import {
  RESERVATION_OCCASION_LABELS,
  type RestaurantReservationConfig,
  type ReservationSubmissionResult,
} from './types';

export interface SubmitDemoReservationOptions {
  now?: Date;
  simulateLatencyMs?: number;
}

/**
 * Demonstration-only reservation submission adapter.
 * Validates the request using shared Zod + restaurant timezone rules and returns
 * an ephemeral confirmation preview without network calls, storage persistence, or bookings.
 * Designed to be swapped with a server action / Route Handler in Phase 05.
 */
export async function submitDemoReservationRequest(
  rawInput: unknown,
  businessName: string,
  config: RestaurantReservationConfig,
  options: SubmitDemoReservationOptions = {}
): Promise<ReservationSubmissionResult> {
  const { now = new Date(), simulateLatencyMs = 240 } = options;

  if (simulateLatencyMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, simulateLatencyMs));
  }

  const validation = validateReservationRequest(rawInput, config, now);
  if (!validation.success) {
    return {
      status: 'validation_error',
      isDemonstration: true,
      fieldErrors: validation.fieldErrors,
      message:
        validation.formError ??
        'Please correct the highlighted fields to preview this reservation request.',
    };
  }

  const data = validation.data;
  const referenceCode = createEphemeralDemoReference('DEMO-RES');

  return {
    status: 'demonstration_validated',
    isDemonstration: true,
    summary: {
      businessName,
      referenceCode,
      requestedDate: data.requestedDate,
      formattedDate: formatRestaurantDateDisplay(data.requestedDate, config.timezone),
      timeSlot: data.timeSlot,
      formattedTime: formatTime24To12(data.timeSlot),
      timezoneLabel: config.timezoneLabel,
      guestCount: data.guestCount,
      guestName: data.guestName,
      occasionLabel: data.occasion
        ? RESERVATION_OCCASION_LABELS[data.occasion]
        : undefined,
      specialRequests: data.specialRequests,
    },
    message: 'Demonstration reservation request validated (no real booking was made).',
    disclaimer:
      'No table has been reserved, no SMS or email confirmation was sent, and none of the entered details were stored or transmitted to an operating restaurant.',
  };
}
