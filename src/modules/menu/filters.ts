import {
  DIETARY_TAG_ORDER,
  type DietaryTag,
  type MenuCategory,
  type MenuCategoryGroup,
  type MenuFilterParams,
  type MenuItem,
} from './types';

export const MAX_MENU_SEARCH_LENGTH = 80;

const PLANT_BASED_TAGS: ReadonlySet<DietaryTag> = new Set(['veg', 'vegan', 'jain']);

export function normalizeSearchQuery(rawQuery: string | undefined): string {
  return (rawQuery ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, MAX_MENU_SEARCH_LENGTH)
    .toLowerCase();
}

export function sanitizeRawSearchInput(rawQuery: string | undefined): string {
  return (rawQuery ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .slice(0, MAX_MENU_SEARCH_LENGTH);
}

export function isDietaryTag(value: string): value is DietaryTag {
  return (DIETARY_TAG_ORDER as readonly string[]).includes(value);
}

/**
 * Verifies that selected dietary tags do not contradict one another
 * (for example, combining Non-Vegetarian with Vegetarian, Vegan, or Jain).
 */
export function areDietaryTagsCompatible(tags: readonly DietaryTag[]): boolean {
  const hasNonVeg = tags.includes('non-veg');
  if (!hasNonVeg) {
    return true;
  }

  return !tags.some((tag) => PLANT_BASED_TAGS.has(tag));
}

export interface DietaryToggleResult {
  tags: readonly DietaryTag[];
  notice?: string;
}

/**
 * Toggles a dietary tag while preventing contradictory active combinations.
 */
export function resolveDietaryToggle(
  current: readonly DietaryTag[],
  toggled: DietaryTag
): DietaryToggleResult {
  if (current.includes(toggled)) {
    return { tags: current.filter((tag) => tag !== toggled) };
  }

  if (toggled === 'non-veg' && current.some((tag) => PLANT_BASED_TAGS.has(tag))) {
    const next = [
      ...current.filter((tag) => !PLANT_BASED_TAGS.has(tag)),
      'non-veg' as const,
    ];
    return {
      tags: next,
      notice:
        'Switched to Non-Vegetarian (Vegetarian, Vegan, and Jain filters cannot combine with Non-Vegetarian).',
    };
  }

  if (PLANT_BASED_TAGS.has(toggled) && current.includes('non-veg')) {
    const next = [...current.filter((tag) => tag !== 'non-veg'), toggled];
    return {
      tags: next,
      notice:
        'Removed Non-Vegetarian because it cannot combine with Vegetarian, Vegan, or Jain filters.',
    };
  }

  return { tags: [...current, toggled] };
}

export interface ParsedMenuSearchParams {
  categorySlug: string;
  query: string;
  dietary: readonly DietaryTag[];
  notice?: string;
}

/**
 * Safely parses and sanitizes URL query parameters for the public menu page.
 * Rejects unknown categories, unknown dietary tags, overly long search text,
 * repeated array parameters, and contradictory dietary combinations.
 */
export function parseMenuSearchParams(
  rawSearch: Record<string, string | string[] | undefined>,
  categories: readonly MenuCategory[]
): ParsedMenuSearchParams {
  const notices: string[] = [];
  const visibleCategorySlugs = new Set(
    categories.filter((c) => c.isVisible).map((c) => c.slug)
  );

  // Category validation
  let categorySlug = 'all';
  const rawCategory = rawSearch.category;
  if (Array.isArray(rawCategory)) {
    notices.push('Ignored repeated category parameters.');
  } else if (typeof rawCategory === 'string' && rawCategory.trim().length > 0) {
    const candidate = rawCategory.trim();
    if (candidate === 'all' || visibleCategorySlugs.has(candidate)) {
      categorySlug = candidate;
    } else {
      notices.push('Ignored an unrecognized menu section filter.');
    }
  }

  // Search query validation
  let query = '';
  const rawQuery = rawSearch.q;
  if (Array.isArray(rawQuery)) {
    notices.push('Ignored repeated search query parameters.');
  } else if (typeof rawQuery === 'string') {
    const cleaned = rawQuery.replace(/[\u0000-\u001f\u007f]/g, '').trim();
    if (cleaned.length > MAX_MENU_SEARCH_LENGTH) {
      notices.push('Long search query text was trimmed to a safe length.');
    }
    query = cleaned.slice(0, MAX_MENU_SEARCH_LENGTH);
  }

  // Dietary filter validation & contradiction removal
  let dietary: DietaryTag[] = [];
  const rawDietary = rawSearch.dietary;
  if (Array.isArray(rawDietary)) {
    notices.push('Ignored repeated dietary filter parameters.');
  } else if (typeof rawDietary === 'string' && rawDietary.trim().length > 0) {
    const tokens = rawDietary
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);

    const uniqueValid: DietaryTag[] = [];
    let hadInvalidToken = false;
    for (const token of tokens) {
      if (isDietaryTag(token)) {
        if (!uniqueValid.includes(token)) {
          uniqueValid.push(token);
        }
      } else {
        hadInvalidToken = true;
      }
    }

    if (hadInvalidToken) {
      notices.push('Ignored unrecognized dietary filters in the URL.');
    }

    if (!areDietaryTagsCompatible(uniqueValid)) {
      // Remove mutually exclusive tags cleanly while retaining compatible modifiers (e.g., gluten-free)
      dietary = uniqueValid.filter(
        (tag) => tag !== 'non-veg' && !PLANT_BASED_TAGS.has(tag)
      );
      notices.push(
        'Reset conflicting dietary filters (Non-Vegetarian cannot be combined with Vegetarian, Vegan, or Jain).'
      );
    } else {
      dietary = uniqueValid;
    }
  }

  return {
    categorySlug,
    query,
    dietary,
    notice: notices.length > 0 ? notices.join(' ') : undefined,
  };
}

/**
 * Predictable combined filtering semantics:
 * - Category: exact match on categorySlug when provided and not 'all'
 * - Dietary tags: AND semantics — item must carry every selected dietary tag
 * - Search query: case-insensitive trimmed substring match across item name,
 *   description, declared ingredients, item notes, and category name
 */
export function filterMenuItems(
  items: readonly MenuItem[],
  categories: readonly MenuCategory[],
  params: MenuFilterParams
): readonly MenuItem[] {
  const visibleCategoryIds = new Set(
    categories.filter((c) => c.isVisible).map((c) => c.id)
  );
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  const normalizedQuery = normalizeSearchQuery(params.query);
  const selectedCategory =
    params.categorySlug && params.categorySlug !== 'all'
      ? categories.find((c) => c.slug === params.categorySlug && c.isVisible)
      : undefined;

  // If a non-'all' category slug was requested that doesn't exist/is hidden, return empty.
  if (params.categorySlug && params.categorySlug !== 'all' && !selectedCategory) {
    return [];
  }

  const requiredDietary = params.dietary ?? [];
  if (requiredDietary.length > 0 && !areDietaryTagsCompatible(requiredDietary)) {
    return [];
  }

  return items
    .filter((item) => {
      if (!visibleCategoryIds.has(item.categoryId)) {
        return false;
      }

      if (selectedCategory && item.categoryId !== selectedCategory.id) {
        return false;
      }

      if (
        requiredDietary.length > 0 &&
        !requiredDietary.every((tag) => item.dietaryTags.includes(tag))
      ) {
        return false;
      }

      if (normalizedQuery.length > 0) {
        const categoryName = categoryById.get(item.categoryId)?.name ?? '';
        const searchableText = [
          item.name,
          item.description,
          ...item.ingredients,
          item.notes ?? '',
          categoryName,
        ]
          .join(' ')
          .toLowerCase();

        if (!searchableText.includes(normalizedQuery)) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function groupMenuItemsByCategory(
  items: readonly MenuItem[],
  categories: readonly MenuCategory[]
): readonly MenuCategoryGroup[] {
  const orderedCategories = [...categories]
    .filter((c) => c.isVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return orderedCategories
    .map((category) => ({
      category,
      items: items
        .filter((item) => item.categoryId === category.id)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    }))
    .filter((group) => group.items.length > 0);
}
