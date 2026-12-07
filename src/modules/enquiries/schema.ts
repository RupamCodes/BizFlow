import { z } from 'zod';
import {
  guestNameSchema,
  optionalEmailSchema,
  optionalPhoneSchema,
  sanitizePlainText,
} from '@/core/validation/contact';
import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';
import {
  addDaysToIsoDate,
  getZonedDateTimeParts,
  parseIsoDateStrict,
} from '@/modules/reservations/timezone';
import {
  ENQUIRY_CATEGORY_META,
  ENQUIRY_CATEGORY_ORDER,
  type EnquiryCategory,
  type EnquiryFieldErrors,
  type EnquiryInput,
  type EnquiryValidationResult,
  type RestaurantEnquiryConfig,
} from './types';

export const MIN_ENQUIRY_SUBJECT_LENGTH = 3;
export const MAX_ENQUIRY_SUBJECT_LENGTH = 120;
export const MIN_ENQUIRY_MESSAGE_LENGTH = 15;
export const MAX_ENQUIRY_MESSAGE_LENGTH = 1500;

export interface ParsedEnquiryCategoryParam {
  category: EnquiryCategory;
  wasInvalid: boolean;
}

/**
 * Safely resolves an optional ?category= URL query parameter without trusting
 * unvalidated strings or array parameters.
 */
export function parseEnquiryCategoryParam(
  raw: string | string[] | undefined
): ParsedEnquiryCategoryParam {
  if (raw === undefined) {
    return { category: 'general', wasInvalid: false };
  }

  if (Array.isArray(raw)) {
    return { category: 'general', wasInvalid: true };
  }

  const normalized = sanitizePlainText(raw).toLowerCase();
  if (normalized.length === 0) {
    return { category: 'general', wasInvalid: false };
  }

  if ((ENQUIRY_CATEGORY_ORDER as readonly string[]).includes(normalized)) {
    return { category: normalized as EnquiryCategory, wasInvalid: false };
  }

  return { category: 'general', wasInvalid: true };
}

export function createEnquirySchema(
  config: RestaurantEnquiryConfig,
  now: Date = new Date()
) {
  const todayStr = getZonedDateTimeParts(now, config.timezone).dateStr;
  const maxEventDate = addDaysToIsoDate(todayStr, config.eventHorizonDays);

  return z
    .object({
      businessSlug: z
        .string()
        .trim()
        .refine(
          (slug) => slug === config.businessSlug && resolveTenantBySlug(slug) !== null,
          {
            message: 'Enquiry does not match an active restaurant configuration.',
          }
        ),
      senderName: guestNameSchema,
      senderPhone: optionalPhoneSchema,
      senderEmail: optionalEmailSchema,
      category: z.enum(ENQUIRY_CATEGORY_ORDER, {
        message: 'Please select a valid enquiry category.',
      }),
      subject: z
        .string()
        .transform((val) => sanitizePlainText(val))
        .refine((val) => val.length >= MIN_ENQUIRY_SUBJECT_LENGTH, {
          message: `Subject must be at least ${MIN_ENQUIRY_SUBJECT_LENGTH} characters.`,
        })
        .refine((val) => val.length <= MAX_ENQUIRY_SUBJECT_LENGTH, {
          message: `Subject must be ${MAX_ENQUIRY_SUBJECT_LENGTH} characters or fewer.`,
        })
        .refine((val) => !/[<>]/.test(val), {
          message: 'Subject contains invalid characters.',
        }),
      message: z
        .string()
        .transform((val) => sanitizePlainText(val, true))
        .refine((val) => val.length >= MIN_ENQUIRY_MESSAGE_LENGTH, {
          message: `Please include a brief message (at least ${MIN_ENQUIRY_MESSAGE_LENGTH} characters).`,
        })
        .refine((val) => val.length <= MAX_ENQUIRY_MESSAGE_LENGTH, {
          message: `Message must be ${MAX_ENQUIRY_MESSAGE_LENGTH} characters or fewer.`,
        })
        .refine((val) => !/[<>]/.test(val), {
          message: 'Message cannot include angle brackets (< or >).',
        }),
      eventDate: z
        .string()
        .optional()
        .transform((val) => sanitizePlainText(val ?? '')),
      approximateGuests: z.preprocess(
        (val) => {
          if (val === undefined || val === null) return undefined;
          if (typeof val === 'string') {
            const trimmed = val.trim();
            if (trimmed.length === 0) return undefined;
            return Number(trimmed);
          }
          return val;
        },
        z.number({ message: 'Enter a valid guest count.' }).optional()
      ),
    })
    .superRefine((data, ctx) => {
      const hasPhone = data.senderPhone.length > 0;
      const hasEmail = data.senderEmail.length > 0;

      if (!hasPhone && !hasEmail) {
        ctx.addIssue({
          code: 'custom',
          path: ['contact'],
          message:
            'Please provide either a phone number or an email address (fictional details recommended).',
        });
      }

      const categoryMeta = ENQUIRY_CATEGORY_META[data.category];
      if (!categoryMeta.isEventRelated) {
        return;
      }

      if (data.eventDate.length > 0) {
        if (!parseIsoDateStrict(data.eventDate)) {
          ctx.addIssue({
            code: 'custom',
            path: ['eventDate'],
            message: 'Please choose a valid preferred event date.',
          });
        } else if (data.eventDate < todayStr) {
          ctx.addIssue({
            code: 'custom',
            path: ['eventDate'],
            message: 'Preferred event date cannot be in the past.',
          });
        } else if (data.eventDate > maxEventDate) {
          ctx.addIssue({
            code: 'custom',
            path: ['eventDate'],
            message: `Preferred event date must be within ${config.eventHorizonDays} days.`,
          });
        }
      }

      if (data.approximateGuests !== undefined) {
        if (
          !Number.isFinite(data.approximateGuests) ||
          !Number.isInteger(data.approximateGuests)
        ) {
          ctx.addIssue({
            code: 'custom',
            path: ['approximateGuests'],
            message: 'Approximate guest count must be a whole number.',
          });
        } else if (
          data.approximateGuests < config.minEventGuests ||
          data.approximateGuests > config.maxEventGuests
        ) {
          ctx.addIssue({
            code: 'custom',
            path: ['approximateGuests'],
            message: `Approximate guests must be between ${config.minEventGuests} and ${config.maxEventGuests}.`,
          });
        }
      }
    });
}

export function validateEnquiryRequest(
  rawInput: unknown,
  config: RestaurantEnquiryConfig,
  now: Date = new Date()
): EnquiryValidationResult {
  const schema = createEnquirySchema(config, now);
  const parsed = schema.safeParse(rawInput);

  if (parsed.success) {
    const isEventRelated = ENQUIRY_CATEGORY_META[parsed.data.category].isEventRelated;

    const cleanData: EnquiryInput = {
      businessSlug: parsed.data.businessSlug,
      senderName: parsed.data.senderName,
      senderPhone: parsed.data.senderPhone || undefined,
      senderEmail: parsed.data.senderEmail || undefined,
      category: parsed.data.category,
      subject: parsed.data.subject,
      message: parsed.data.message,
      eventDate:
        isEventRelated && parsed.data.eventDate.length > 0
          ? parsed.data.eventDate
          : undefined,
      approximateGuests: isEventRelated ? parsed.data.approximateGuests : undefined,
    };

    return { success: true, data: cleanData };
  }

  const fieldErrors: EnquiryFieldErrors = {};
  let formError: string | undefined;

  for (const issue of parsed.error.issues) {
    const fieldKey = issue.path[0] as keyof EnquiryInput | 'contact' | undefined;
    if (fieldKey && !fieldErrors[fieldKey]) {
      fieldErrors[fieldKey] = issue.message;
    } else if (!fieldKey && !formError) {
      formError = issue.message;
    }
  }

  // Ensure cross-field contact & event-date/guest checks surface immediately on first submit
  if (rawInput && typeof rawInput === 'object') {
    const record = rawInput as Record<string, unknown>;
    const rawPhone =
      typeof record.senderPhone === 'string' ? record.senderPhone.trim() : '';
    const rawEmail =
      typeof record.senderEmail === 'string' ? record.senderEmail.trim() : '';
    if (rawPhone.length === 0 && rawEmail.length === 0 && !fieldErrors.contact) {
      fieldErrors.contact =
        'Please provide either a phone number or an email address (fictional details recommended).';
    }

    const rawCat = typeof record.category === 'string' ? record.category.trim() : '';
    const isEventRelated =
      (ENQUIRY_CATEGORY_ORDER as readonly string[]).includes(rawCat) &&
      ENQUIRY_CATEGORY_META[rawCat as EnquiryCategory].isEventRelated;

    if (isEventRelated) {
      const todayStr = getZonedDateTimeParts(now, config.timezone).dateStr;
      const maxEventDate = addDaysToIsoDate(todayStr, config.eventHorizonDays);
      const rawEventDate =
        typeof record.eventDate === 'string' ? sanitizePlainText(record.eventDate) : '';
      if (rawEventDate.length > 0 && !fieldErrors.eventDate) {
        if (!parseIsoDateStrict(rawEventDate)) {
          fieldErrors.eventDate = 'Please choose a valid preferred event date.';
        } else if (rawEventDate < todayStr) {
          fieldErrors.eventDate = 'Preferred event date cannot be in the past.';
        } else if (rawEventDate > maxEventDate) {
          fieldErrors.eventDate = `Preferred event date must be within ${config.eventHorizonDays} days.`;
        }
      }

      const rawGuests = record.approximateGuests;
      const guestStr =
        typeof rawGuests === 'string'
          ? rawGuests.trim()
          : typeof rawGuests === 'number'
            ? String(rawGuests)
            : '';
      if (guestStr.length > 0 && !fieldErrors.approximateGuests) {
        const num = Number(guestStr);
        if (!Number.isFinite(num) || !Number.isInteger(num)) {
          fieldErrors.approximateGuests =
            'Approximate guest count must be a whole number.';
        } else if (num < config.minEventGuests || num > config.maxEventGuests) {
          fieldErrors.approximateGuests = `Approximate guests must be between ${config.minEventGuests} and ${config.maxEventGuests}.`;
        }
      }
    }
  }

  return {
    success: false,
    fieldErrors,
    formError:
      formError ??
      fieldErrors.contact ??
      'Please review the highlighted fields before continuing.',
  };
}
