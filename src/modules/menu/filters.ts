import {
  DIETARY_TAG_ORDER,
  type DietaryTag,
  type MenuCategory,
  type MenuCategoryGroup,
  type MenuFilterParams,
  type MenuItem,
} from './types';

export function normalizeSearchQuery(rawQuery: string | undefined): string {
  return (rawQuery ?? '').trim().toLowerCase();
}

export function isDietaryTag(value: string): value is DietaryTag {
  return (DIETARY_TAG_ORDER as readonly string[]).includes(value);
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
