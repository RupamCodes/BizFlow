import { z } from 'zod';
import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';
import { sanitizePlainText } from '@/core/validation/contact';
import { findAllowedMenuImageBySrc } from './assets';
import { areDietaryTagsCompatible, isDietaryTag } from './filters';
import { DIETARY_TAG_ORDER, type DietaryTag, type MenuCategory } from './types';

export const MAX_MENU_ITEM_NAME_LENGTH = 90;
export const MAX_MENU_ITEM_DESCRIPTION_LENGTH = 360;
export const MAX_MENU_ITEM_NOTES_LENGTH = 180;
export const MAX_CATEGORY_NAME_LENGTH = 60;
export const MAX_CATEGORY_DESCRIPTION_LENGTH = 240;
export const MAX_MENU_PRICE_RUPEES = 25000;
export const MAX_MENU_PRICE_PAISE = MAX_MENU_PRICE_RUPEES * 100;
export const MAX_DISPLAY_ORDER = 999;

const PRICE_INPUT_PATTERN = /^\d+(?:\.\d{1,2})?$/;

export type PriceParseResult = { ok: true; paise: number } | { ok: false; error: string };

/**
 * Parses an INR rupee string or finite number strictly into integer paise without
 * floating-point multiplication errors. Rejects NaN, Infinity, negatives,
 * scientific notation, non-numeric characters, and more than 2 decimal places.
 */
export function parseInrRupeesToPaise(raw: unknown): PriceParseResult {
  let rawStr: string;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) {
      return { ok: false, error: 'Enter a finite INR price.' };
    }
    rawStr = String(raw);
  } else if (typeof raw === 'string') {
    rawStr = sanitizePlainText(raw);
  } else {
    return { ok: false, error: 'Please enter a valid price in INR.' };
  }

  if (rawStr.length === 0) {
    return { ok: false, error: 'Price in INR is required.' };
  }

  if (rawStr.startsWith('-')) {
    return { ok: false, error: 'Price cannot be negative.' };
  }

  if (!PRICE_INPUT_PATTERN.test(rawStr)) {
    return {
      ok: false,
      error:
        'Enter a numeric INR amount with at most two decimal places (e.g., 380 or 380.50).',
    };
  }

  const [wholePart, fracPart = ''] = rawStr.split('.');
  const wholeNum = Number(wholePart);
  const fracNum = Number(fracPart.padEnd(2, '0'));

  if (!Number.isSafeInteger(wholeNum) || !Number.isSafeInteger(fracNum)) {
    return { ok: false, error: 'Price value is outside supported range.' };
  }

  const paise = wholeNum * 100 + fracNum;
  if (paise > MAX_MENU_PRICE_PAISE) {
    return {
      ok: false,
      error: `Price cannot exceed ₹${MAX_MENU_PRICE_RUPEES.toLocaleString('en-IN')}.`,
    };
  }

  return { ok: true, paise };
}

export function formatPaiseToRupeesInput(paise: number): string {
  const whole = Math.floor(paise / 100);
  const frac = paise % 100;
  if (frac === 0) {
    return String(whole);
  }
  return `${whole}.${String(frac).padStart(2, '0')}`;
}

export function parseAllergensInput(raw: string | undefined):
  | {
      ok: true;
      allergens: readonly string[];
    }
  | {
      ok: false;
      error: string;
    } {
  const cleaned = sanitizePlainText(raw ?? '');
  if (cleaned.length === 0) {
    return { ok: true, allergens: [] };
  }

  if (/[<>]/.test(cleaned)) {
    return { ok: false, error: 'Allergen list contains invalid characters (< or >).' };
  }

  const tokens = cleaned
    .split(',')
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  if (tokens.length > 8) {
    return {
      ok: false,
      error: 'List up to 8 allergen declarations separated by commas.',
    };
  }

  const deduped: string[] = [];
  for (const token of tokens) {
    if (token.length < 2 || token.length > 40) {
      return {
        ok: false,
        error: 'Each allergen declaration must be between 2 and 40 characters.',
      };
    }
    if (!deduped.some((existing) => existing.toLowerCase() === token.toLowerCase())) {
      deduped.push(token);
    }
  }

  return { ok: true, allergens: deduped };
}

export function slugifyMenuSegment(input: string, fallback = 'item'): string {
  const slug = sanitizePlainText(input)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug.length > 0 ? slug : fallback;
}

export interface ValidatedMenuItemData {
  businessSlug: string;
  name: string;
  description: string;
  categoryId: string;
  pricePaise: number;
  dietaryTags: readonly DietaryTag[];
  allergens: readonly string[];
  isAvailable: boolean;
  isFeatured: boolean;
  displayOrder: number;
  image?: ReturnType<typeof findAllowedMenuImageBySrc> & object;
  notes?: string;
}

export type MenuItemValidationResult =
  | { ok: true; data: ValidatedMenuItemData }
  | { ok: false; fieldErrors: Record<string, string>; formError: string };

export function validateMenuItemInput(
  rawInput: unknown,
  categories: readonly MenuCategory[],
  expectedBusinessSlug: string
): MenuItemValidationResult {
  const validCategoryIds = new Set(
    categories
      .filter((cat) => cat.businessSlug === expectedBusinessSlug)
      .map((cat) => cat.id)
  );

  const schema = z.object({
    businessSlug: z
      .string()
      .trim()
      .refine(
        (slug) => slug === expectedBusinessSlug && resolveTenantBySlug(slug) !== null,
        {
          message: 'Menu item does not belong to the active demonstration workspace.',
        }
      ),
    name: z
      .string()
      .transform((v) => sanitizePlainText(v))
      .refine((v) => v.length >= 2, {
        message: 'Item name is required (at least 2 characters).',
      })
      .refine((v) => v.length <= MAX_MENU_ITEM_NAME_LENGTH, {
        message: `Item name must be ${MAX_MENU_ITEM_NAME_LENGTH} characters or fewer.`,
      })
      .refine((v) => !/[<>]/.test(v), {
        message: 'Item name contains invalid characters (< or >).',
      }),
    description: z
      .string()
      .transform((v) => sanitizePlainText(v))
      .refine((v) => v.length >= 10, {
        message: 'Provide a concise description (at least 10 characters).',
      })
      .refine((v) => v.length <= MAX_MENU_ITEM_DESCRIPTION_LENGTH, {
        message: `Description must be ${MAX_MENU_ITEM_DESCRIPTION_LENGTH} characters or fewer.`,
      })
      .refine((v) => !/[<>]/.test(v), {
        message: 'Description contains invalid characters (< or >).',
      }),
    categoryId: z
      .string()
      .trim()
      .refine((id) => validCategoryIds.has(id), {
        message: 'Select a valid category belonging to this workspace.',
      }),
    priceRupeesInput: z.unknown(),
    dietaryTags: z
      .array(z.string())
      .transform((arr) =>
        arr
          .map((t) => t.trim().toLowerCase())
          .filter(
            (t, idx, list): t is DietaryTag => isDietaryTag(t) && list.indexOf(t) === idx
          )
      )
      .refine((tags) => tags.length > 0, {
        message: 'Select at least one dietary profile tag.',
      })
      .refine((tags) => areDietaryTagsCompatible(tags), {
        message:
          'Non-Vegetarian cannot be combined with Vegetarian, Vegan, or Jain tags.',
      }),
    allergensInput: z.string().optional(),
    isAvailable: z.boolean(),
    isFeatured: z.boolean(),
    displayOrderInput: z.preprocess(
      (val) => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string' && val.trim().length > 0) return Number(val.trim());
        return NaN;
      },
      z
        .number({ message: 'Enter a whole-number display order.' })
        .int('Display order must be a whole number.')
        .min(1, 'Display order must be at least 1.')
        .max(MAX_DISPLAY_ORDER, `Display order cannot exceed ${MAX_DISPLAY_ORDER}.`)
    ),
    imageSrc: z
      .string()
      .optional()
      .transform((v) => sanitizePlainText(v ?? '')),
    notes: z
      .string()
      .optional()
      .transform((v) => sanitizePlainText(v ?? ''))
      .refine((v) => v.length <= MAX_MENU_ITEM_NOTES_LENGTH, {
        message: `Notes must be ${MAX_MENU_ITEM_NOTES_LENGTH} characters or fewer.`,
      })
      .refine((v) => !/[<>]/.test(v), {
        message: 'Notes contain invalid characters (< or >).',
      }),
  });

  const parsed = schema.safeParse(rawInput);
  const fieldErrors: Record<string, string> = {};

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
  }

  // Always check custom INR & allergen & allowed image rules in the same single pass
  const rawRecord =
    rawInput && typeof rawInput === 'object' ? (rawInput as Record<string, unknown>) : {};
  const priceCheck = parseInrRupeesToPaise(rawRecord.priceRupeesInput);
  if (!priceCheck.ok && !fieldErrors.priceRupeesInput) {
    fieldErrors.priceRupeesInput = priceCheck.error;
  }

  const allergenCheck = parseAllergensInput(
    typeof rawRecord.allergensInput === 'string' ? rawRecord.allergensInput : undefined
  );
  if (!allergenCheck.ok && !fieldErrors.allergensInput) {
    fieldErrors.allergensInput = allergenCheck.error;
  }

  const rawImageSrc =
    typeof rawRecord.imageSrc === 'string' ? sanitizePlainText(rawRecord.imageSrc) : '';
  const resolvedImage =
    rawImageSrc.length > 0
      ? findAllowedMenuImageBySrc(expectedBusinessSlug, rawImageSrc)
      : undefined;
  if (rawImageSrc.length > 0 && !resolvedImage) {
    fieldErrors.imageSrc =
      'Only approved restaurant gallery photographs may be linked in this demo workspace.';
  }

  if (
    !parsed.success ||
    !priceCheck.ok ||
    !allergenCheck.ok ||
    Object.keys(fieldErrors).length > 0
  ) {
    return {
      ok: false,
      fieldErrors,
      formError: 'Please review the highlighted menu item fields.',
    };
  }

  // Canonical dietary tag ordering
  const sortedDietaryTags = DIETARY_TAG_ORDER.filter((tag) =>
    parsed.data.dietaryTags.includes(tag)
  );

  return {
    ok: true,
    data: {
      businessSlug: parsed.data.businessSlug,
      name: parsed.data.name,
      description: parsed.data.description,
      categoryId: parsed.data.categoryId,
      pricePaise: priceCheck.paise,
      dietaryTags: sortedDietaryTags,
      allergens: allergenCheck.allergens,
      isAvailable: parsed.data.isAvailable,
      isFeatured: parsed.data.isFeatured,
      displayOrder: parsed.data.displayOrderInput,
      image: resolvedImage ?? undefined,
      notes: parsed.data.notes.length > 0 ? parsed.data.notes : undefined,
    },
  };
}

export interface ValidatedCategoryData {
  businessSlug: string;
  name: string;
  description: string;
  isVisible: boolean;
  displayOrder: number;
}

export type CategoryValidationResult =
  | { ok: true; data: ValidatedCategoryData }
  | { ok: false; fieldErrors: Record<string, string>; formError: string };

export function validateCategoryInput(
  rawInput: unknown,
  existingCategories: readonly MenuCategory[],
  editingCategoryId: string | null,
  expectedBusinessSlug: string
): CategoryValidationResult {
  const schema = z.object({
    businessSlug: z
      .string()
      .trim()
      .refine(
        (slug) => slug === expectedBusinessSlug && resolveTenantBySlug(slug) !== null,
        {
          message: 'Category does not belong to the active demonstration workspace.',
        }
      ),
    name: z
      .string()
      .transform((v) => sanitizePlainText(v))
      .refine((v) => v.length >= 2, {
        message: 'Category name is required (at least 2 characters).',
      })
      .refine((v) => v.length <= MAX_CATEGORY_NAME_LENGTH, {
        message: `Category name must be ${MAX_CATEGORY_NAME_LENGTH} characters or fewer.`,
      })
      .refine((v) => !/[<>]/.test(v), {
        message: 'Category name contains invalid characters (< or >).',
      })
      .refine(
        (v) =>
          !existingCategories.some(
            (cat) =>
              cat.businessSlug === expectedBusinessSlug &&
              cat.id !== editingCategoryId &&
              cat.name.trim().toLowerCase() === v.toLowerCase()
          ),
        {
          message: 'A menu category with this name already exists in this workspace.',
        }
      ),
    description: z
      .string()
      .transform((v) => sanitizePlainText(v))
      .refine((v) => v.length >= 10, {
        message: 'Provide a concise category description (at least 10 characters).',
      })
      .refine((v) => v.length <= MAX_CATEGORY_DESCRIPTION_LENGTH, {
        message: `Category description must be ${MAX_CATEGORY_DESCRIPTION_LENGTH} characters or fewer.`,
      })
      .refine((v) => !/[<>]/.test(v), {
        message: 'Description contains invalid characters (< or >).',
      }),
    isVisible: z.boolean(),
    displayOrderInput: z.preprocess(
      (val) => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string' && val.trim().length > 0) return Number(val.trim());
        return NaN;
      },
      z
        .number({ message: 'Enter a whole-number display order.' })
        .int('Display order must be a whole number.')
        .min(1, 'Display order must be at least 1.')
        .max(MAX_DISPLAY_ORDER, `Display order cannot exceed ${MAX_DISPLAY_ORDER}.`)
    ),
  });

  const parsed = schema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      fieldErrors,
      formError: 'Please review the highlighted category fields.',
    };
  }

  return {
    ok: true,
    data: {
      businessSlug: parsed.data.businessSlug,
      name: parsed.data.name,
      description: parsed.data.description,
      isVisible: parsed.data.isVisible,
      displayOrder: parsed.data.displayOrderInput,
    },
  };
}
