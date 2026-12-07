import { z } from 'zod';
import {
  guestNameSchema,
  optionalEmailSchema,
  requiredPhoneSchema,
  sanitizePlainText,
} from '@/core/validation/contact';
import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';
import {
  formatRestaurantDateDisplay,
  getDateBookingAvailability,
  getTimeSlotsForDate,
} from './timezone';
import {
  RESERVATION_OCCASION_ORDER,
  type ReservationFieldErrors,
  type ReservationOccasion,
  type ReservationRequestInput,
  type ReservationValidationResult,
  type RestaurantReservationConfig,
} from './types';

export const MAX_SPECIAL_REQUESTS_LENGTH = 400;
export const DEFAULT_GUEST_COUNT = 2;

export interface ParsedReservationSearchParams {
  requestedDate?: string;
  guestCount?: number;
  notice?: string;
}

/**
 * Safely parses optional ?date= and ?guests= query parameters for the reservations page.
 * Rejects malformed strings, array values, past/closed dates, and out-of-range counts.
 */
export function parseReservationSearchParams(
  rawSearch: Record<string, string | string[] | undefined>,
  config: RestaurantReservationConfig,
  now: Date = new Date()
): ParsedReservationSearchParams {
  const notices: string[] = [];
  let requestedDate: string | undefined;
  let guestCount: number | undefined;

  const rawDate = rawSearch.date;
  if (Array.isArray(rawDate)) {
    notices.push('Ignored repeated date query parameters.');
  } else if (typeof rawDate === 'string' && rawDate.trim().length > 0) {
    const candidate = sanitizePlainText(rawDate);
    const availability = getDateBookingAvailability(candidate, config, now);
    if (availability.isAvailable) {
      requestedDate = candidate;
    } else {
      notices.push(
        availability.reason ??
          `Requested date (${formatRestaurantDateDisplay(candidate, config.timezone)}) is unavailable; selected the earliest open date instead.`
      );
    }
  }

  const rawGuests = rawSearch.guests;
  if (Array.isArray(rawGuests)) {
    notices.push('Ignored repeated guest count query parameters.');
  } else if (typeof rawGuests === 'string' && rawGuests.trim().length > 0) {
    const parsed = Number(rawGuests.trim());
    if (
      Number.isInteger(parsed) &&
      parsed >= config.minGuests &&
      parsed <= config.maxGuests
    ) {
      guestCount = parsed;
    } else {
      notices.push(
        `Guest count in link was adjusted to valid dining room range (${config.minGuests}–${config.maxGuests} guests).`
      );
    }
  }

  return {
    requestedDate,
    guestCount,
    notice: notices.length > 0 ? notices.join(' ') : undefined,
  };
}

export function createReservationRequestSchema(
  config: RestaurantReservationConfig,
  now: Date = new Date()
) {
  return z
    .object({
      businessSlug: z
        .string()
        .trim()
        .refine(
          (slug) => slug === config.businessSlug && resolveTenantBySlug(slug) !== null,
          {
            message:
              'Reservation request does not match an active restaurant configuration.',
          }
        ),
      requestedDate: z
        .string()
        .trim()
        .min(1, { message: 'Please choose a dining date.' })
        .superRefine((dateStr, ctx) => {
          const dateStatus = getDateBookingAvailability(dateStr, config, now);
          if (!dateStatus.isAvailable) {
            ctx.addIssue({
              code: 'custom',
              message:
                dateStatus.reason ?? 'Selected date is unavailable for reservations.',
            });
          }
        }),
      timeSlot: z
        .string()
        .trim()
        .min(1, { message: 'Please select a preferred seating time.' }),
      guestCount: z.preprocess(
        (val) => {
          if (typeof val === 'number') return val;
          if (typeof val === 'string' && val.trim().length > 0) {
            return Number(val.trim());
          }
          return NaN;
        },
        z
          .number({ message: 'Please enter a valid number of guests.' })
          .refine((n) => Number.isInteger(n), {
            message: 'Guest count must be a whole number.',
          })
          .refine((n) => n >= config.minGuests, {
            message: `Party size must be at least ${config.minGuests} guest.`,
          })
          .refine((n) => n <= config.maxGuests, {
            message: `Online table requests accommodate up to ${config.maxGuests} guests. Please submit a Large Group Enquiry for ${config.largeGroupThreshold}+ guests.`,
          })
      ),
      guestName: guestNameSchema,
      guestPhone: requiredPhoneSchema,
      guestEmail: optionalEmailSchema,
      occasion: z
        .union([z.enum(RESERVATION_OCCASION_ORDER), z.literal('')])
        .optional()
        .transform((val): ReservationOccasion | undefined =>
          val && (val as string).length > 0 ? val : undefined
        ),
      specialRequests: z
        .string()
        .optional()
        .transform((val) => sanitizePlainText(val ?? '', true))
        .refine((val) => val.length <= MAX_SPECIAL_REQUESTS_LENGTH, {
          message: `Special requests must be ${MAX_SPECIAL_REQUESTS_LENGTH} characters or fewer.`,
        })
        .refine((val) => !/[<>]/.test(val), {
          message: 'Special requests cannot include angle brackets (< or >).',
        }),
    })
    .superRefine((data, ctx) => {
      const dateStatus = getDateBookingAvailability(data.requestedDate, config, now);
      if (!dateStatus.isAvailable) {
        ctx.addIssue({
          code: 'custom',
          path: ['requestedDate'],
          message: dateStatus.reason ?? 'Selected date is unavailable for reservations.',
        });
        return;
      }

      const slots = getTimeSlotsForDate(data.requestedDate, config, now);
      const matched = slots.find((slot) => slot.value === data.timeSlot);
      if (!matched) {
        ctx.addIssue({
          code: 'custom',
          path: ['timeSlot'],
          message: 'Selected time slot is outside configured dining service hours.',
        });
      } else if (!matched.isAvailable) {
        ctx.addIssue({
          code: 'custom',
          path: ['timeSlot'],
          message:
            matched.unavailableReason ??
            'This seating time has already passed today in restaurant local time.',
        });
      }
    });
}

export function validateReservationRequest(
  rawInput: unknown,
  config: RestaurantReservationConfig,
  now: Date = new Date()
): ReservationValidationResult {
  const schema = createReservationRequestSchema(config, now);
  const parsed = schema.safeParse(rawInput);

  if (parsed.success) {
    const cleanData: ReservationRequestInput = {
      businessSlug: parsed.data.businessSlug,
      requestedDate: parsed.data.requestedDate,
      timeSlot: parsed.data.timeSlot,
      guestCount: parsed.data.guestCount,
      guestName: parsed.data.guestName,
      guestPhone: parsed.data.guestPhone,
      guestEmail: parsed.data.guestEmail || undefined,
      occasion: parsed.data.occasion,
      specialRequests: parsed.data.specialRequests || undefined,
    };
    return { success: true, data: cleanData };
  }

  const fieldErrors: ReservationFieldErrors = {};
  let formError: string | undefined;

  for (const issue of parsed.error.issues) {
    const fieldKey = issue.path[0] as keyof ReservationRequestInput | undefined;
    if (fieldKey && !fieldErrors[fieldKey]) {
      fieldErrors[fieldKey] = issue.message;
    } else if (!fieldKey && !formError) {
      formError = issue.message;
    }
  }

  // Ensure date + timeSlot service-window validation runs even when sibling fields fail
  if (
    rawInput &&
    typeof rawInput === 'object' &&
    'requestedDate' in rawInput &&
    'timeSlot' in rawInput
  ) {
    const rawDate =
      typeof rawInput.requestedDate === 'string' ? rawInput.requestedDate.trim() : '';
    const rawSlot = typeof rawInput.timeSlot === 'string' ? rawInput.timeSlot.trim() : '';
    if (
      rawDate.length > 0 &&
      rawSlot.length > 0 &&
      !fieldErrors.requestedDate &&
      !fieldErrors.timeSlot
    ) {
      const slots = getTimeSlotsForDate(rawDate, config, now);
      const matched = slots.find((slot) => slot.value === rawSlot);
      if (!matched) {
        fieldErrors.timeSlot =
          'Selected time slot is outside configured dining service hours.';
      } else if (!matched.isAvailable) {
        fieldErrors.timeSlot =
          matched.unavailableReason ??
          'This seating time has already passed today in restaurant local time.';
      }
    }
  }

  return {
    success: false,
    fieldErrors,
    formError: formError ?? 'Please review the highlighted fields before continuing.',
  };
}
