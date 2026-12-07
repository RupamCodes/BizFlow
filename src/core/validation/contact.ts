import { z } from 'zod';

/**
 * Removes ASCII control characters while preserving printable text and newlines when needed.
 */
export function sanitizePlainText(value: string, allowNewlines = false): string {
  const withoutControl = allowNewlines
    ? value.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '')
    : value.replace(/[\u0000-\u001f\u007f]/g, '');
  return withoutControl.trim();
}

const PHONE_CHAR_PATTERN = /^[+\d\s().-]+$/;
const REPEATED_DIGIT_PATTERN = /^(\d)\1+$/;
const INDIAN_MOBILE_OR_STD_PATTERN = /^[6-9]\d{9}$/;

/**
 * Validates Indian mobile/landline formats (+91 or 10 digits) as well as standard E.164
 * international numbers (+<country><number>), while rejecting short fragments,
 * non-phone characters, and uniform repeated digit sequences (for example 0000000000).
 */
export function isValidPhoneNumber(raw: string): boolean {
  const cleaned = sanitizePlainText(raw);
  if (cleaned.length < 10 || cleaned.length > 22) {
    return false;
  }

  if (!PHONE_CHAR_PATTERN.test(cleaned)) {
    return false;
  }

  // Only allow a single '+' at the very beginning
  if (cleaned.includes('+') && !cleaned.startsWith('+')) {
    return false;
  }
  if ((cleaned.match(/\+/g) ?? []).length > 1) {
    return false;
  }

  const digitsOnly = cleaned.replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    return false;
  }

  if (REPEATED_DIGIT_PATTERN.test(digitsOnly)) {
    return false;
  }

  // Indian numbers (+91 ..., 0..., or plain 10-digit)
  if (cleaned.startsWith('+91')) {
    const national = digitsOnly.slice(2);
    return (
      INDIAN_MOBILE_OR_STD_PATTERN.test(national) &&
      !REPEATED_DIGIT_PATTERN.test(national)
    );
  }

  if (!cleaned.startsWith('+')) {
    const national =
      digitsOnly.length === 11 && digitsOnly.startsWith('0')
        ? digitsOnly.slice(1)
        : digitsOnly;
    return (
      INDIAN_MOBILE_OR_STD_PATTERN.test(national) &&
      !REPEATED_DIGIT_PATTERN.test(national)
    );
  }

  // Non-Indian E.164 (+<countryCode><subscriber>) must not start with +0
  return !digitsOnly.startsWith('0');
}

export function normalizePhoneForDisplay(raw: string): string {
  return sanitizePlainText(raw).replace(/\s+/g, ' ');
}

export const guestNameSchema = z
  .string()
  .transform((val) => sanitizePlainText(val))
  .refine((val) => val.length >= 2, {
    message: 'Please enter a name (at least 2 characters).',
  })
  .refine((val) => val.length <= 80, {
    message: 'Name must be 80 characters or fewer.',
  })
  .refine((val) => !/[<>]/.test(val), {
    message: 'Name contains invalid characters.',
  });

export const requiredPhoneSchema = z
  .string()
  .transform((val) => normalizePhoneForDisplay(val))
  .refine((val) => val.length > 0, {
    message: 'Please enter a phone number (fictional demo number recommended).',
  })
  .refine((val) => isValidPhoneNumber(val), {
    message:
      'Enter a valid 10-digit Indian phone number (such as +91 80 0000 0000) or +international number.',
  });

export const optionalPhoneSchema = z
  .string()
  .optional()
  .transform((val) => normalizePhoneForDisplay(val ?? ''))
  .refine((val) => val.length === 0 || isValidPhoneNumber(val), {
    message:
      'Enter a valid 10-digit Indian phone number (such as +91 80 0000 0000) or leave blank.',
  });

const emailFormatSchema = z.string().email({
  message: 'Please enter a valid email address (for example guest@example.com).',
});

export const optionalEmailSchema = z
  .string()
  .optional()
  .transform((val) => sanitizePlainText(val ?? '').toLowerCase())
  .refine((val) => val.length <= 160, {
    message: 'Email address must be 160 characters or fewer.',
  })
  .refine((val) => val.length === 0 || emailFormatSchema.safeParse(val).success, {
    message: 'Please enter a valid email address (for example guest@example.com).',
  });
