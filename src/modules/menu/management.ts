import { areDietaryTagsCompatible, normalizeSearchQuery } from './filters';
import type {
  CategoryDeletionResult,
  CategoryMutationResult,
  MenuDeletionResult,
  MenuItemMutationResult,
  MenuManagementFilterParams,
  MenuSortOption,
} from './management-types';
import type { MenuCategory, MenuItem, RestaurantMenuData } from './types';
import {
  slugifyMenuSegment,
  validateCategoryInput,
  validateMenuItemInput,
} from './validation';

/**
 * Produces an isolated deep clone of a canonical RestaurantMenuData structure so
 * demonstration workspace edits never mutate source module constants.
 */
export function cloneRestaurantMenu(menu: RestaurantMenuData): RestaurantMenuData {
  return {
    businessSlug: menu.businessSlug,
    currency: menu.currency,
    allergyDisclaimer: menu.allergyDisclaimer,
    categories: menu.categories.map((cat) => ({ ...cat })),
    items: menu.items.map((item) => ({
      ...item,
      dietaryTags: [...item.dietaryTags],
      ingredients: [...item.ingredients],
      allergens: item.allergens ? [...item.allergens] : undefined,
      image: item.image ? { ...item.image } : undefined,
    })),
  };
}

/**
 * Generates a unique, readable identifier prefixed cleanly (`dish-` / `cat-`).
 */
export function generateUniqueEntityId(
  prefix: string,
  name: string,
  existingIds: ReadonlySet<string>
): string {
  const baseSlug = slugifyMenuSegment(name, prefix);
  const direct = `${prefix}-${baseSlug}`;
  if (!existingIds.has(direct)) {
    return direct;
  }

  let suffix = 2;
  while (existingIds.has(`${direct}-${suffix}`)) {
    suffix += 1;
  }
  return `${direct}-${suffix}`;
}

export function generateUniqueCategorySlug(
  name: string,
  existingCategories: readonly MenuCategory[],
  excludeCategoryId?: string
): string {
  const existingSlugs = new Set(
    existingCategories.filter((c) => c.id !== excludeCategoryId).map((c) => c.slug)
  );
  const baseSlug = slugifyMenuSegment(name, 'section');
  if (!existingSlugs.has(baseSlug)) {
    return baseSlug;
  }

  let suffix = 2;
  while (existingSlugs.has(`${baseSlug}-${suffix}`)) {
    suffix += 1;
  }
  return `${baseSlug}-${suffix}`;
}

/**
 * Filters and sorts all workspace items (including items inside hidden categories or
 * currently unavailable dishes) for the operational Menu Manager table/list.
 */
export function filterAndSortManagedMenuItems(
  items: readonly MenuItem[],
  categories: readonly MenuCategory[],
  params: MenuManagementFilterParams
): readonly MenuItem[] {
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const query = normalizeSearchQuery(params.query);
  const selectedCategory =
    params.categorySlug && params.categorySlug !== 'all'
      ? categories.find((c) => c.slug === params.categorySlug)
      : undefined;

  if (params.categorySlug && params.categorySlug !== 'all' && !selectedCategory) {
    return [];
  }

  const dietary = params.dietary ?? [];
  if (dietary.length > 0 && !areDietaryTagsCompatible(dietary)) {
    return [];
  }

  const filtered = items.filter((item) => {
    if (selectedCategory && item.categoryId !== selectedCategory.id) {
      return false;
    }

    if (params.availability === 'available' && !item.isAvailable) {
      return false;
    }
    if (params.availability === 'unavailable' && item.isAvailable) {
      return false;
    }

    if (params.featured === 'featured' && !item.isFeatured) {
      return false;
    }
    if (params.featured === 'standard' && item.isFeatured) {
      return false;
    }

    if (dietary.length > 0 && !dietary.every((tag) => item.dietaryTags.includes(tag))) {
      return false;
    }

    if (query.length > 0) {
      const catName = categoryById.get(item.categoryId)?.name ?? '';
      const haystack = [
        item.name,
        item.description,
        ...item.ingredients,
        ...(item.allergens ?? []),
        item.notes ?? '',
        catName,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });

  const sortBy: MenuSortOption = params.sortBy ?? 'display-order';

  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'price-asc':
        return a.pricePaise - b.pricePaise || a.displayOrder - b.displayOrder;
      case 'price-desc':
        return b.pricePaise - a.pricePaise || a.displayOrder - b.displayOrder;
      case 'category': {
        const orderA = categoryById.get(a.categoryId)?.displayOrder ?? 999;
        const orderB = categoryById.get(b.categoryId)?.displayOrder ?? 999;
        return orderA - orderB || a.displayOrder - b.displayOrder;
      }
      case 'display-order':
      default:
        return a.displayOrder - b.displayOrder || a.name.localeCompare(b.name);
    }
  });
}

export function getCategoryItemCounts(
  items: readonly MenuItem[]
): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.categoryId, (counts.get(item.categoryId) ?? 0) + 1);
  }
  return counts;
}

export function createMenuItemInCatalog(
  menu: RestaurantMenuData,
  rawInput: unknown
): MenuItemMutationResult {
  const validation = validateMenuItemInput(rawInput, menu.categories, menu.businessSlug);
  if (!validation.ok) {
    return validation;
  }

  const existingIds = new Set(menu.items.map((item) => item.id));
  const id = generateUniqueEntityId('dish', validation.data.name, existingIds);

  const created: MenuItem = {
    id,
    businessSlug: validation.data.businessSlug,
    categoryId: validation.data.categoryId,
    name: validation.data.name,
    description: validation.data.description,
    pricePaise: validation.data.pricePaise,
    dietaryTags: validation.data.dietaryTags,
    ingredients: [],
    allergens:
      validation.data.allergens.length > 0 ? validation.data.allergens : undefined,
    notes: validation.data.notes,
    isAvailable: validation.data.isAvailable,
    isFeatured: validation.data.isFeatured,
    featuredPlacement: validation.data.isFeatured
      ? validation.data.image
        ? 'photographed'
        : 'print-list'
      : undefined,
    displayOrder: validation.data.displayOrder,
    image: validation.data.image,
  };

  return {
    ok: true,
    menu: {
      ...menu,
      items: [...menu.items, created],
    },
    entity: created,
    message: `Added "${created.name}" to the demonstration catalog.`,
  };
}

export function updateMenuItemInCatalog(
  menu: RestaurantMenuData,
  itemId: string,
  rawInput: unknown
): MenuItemMutationResult {
  const existingIndex = menu.items.findIndex(
    (item) => item.id === itemId && item.businessSlug === menu.businessSlug
  );
  if (existingIndex === -1) {
    return {
      ok: false,
      fieldErrors: {},
      formError: 'Selected menu item could not be found in this workspace.',
    };
  }

  const validation = validateMenuItemInput(rawInput, menu.categories, menu.businessSlug);
  if (!validation.ok) {
    return validation;
  }

  const existing = menu.items[existingIndex];
  if (!existing) {
    return {
      ok: false,
      fieldErrors: {},
      formError: 'Selected menu item could not be found in this workspace.',
    };
  }

  const updated: MenuItem = {
    ...existing,
    categoryId: validation.data.categoryId,
    name: validation.data.name,
    description: validation.data.description,
    pricePaise: validation.data.pricePaise,
    dietaryTags: validation.data.dietaryTags,
    allergens:
      validation.data.allergens.length > 0 ? validation.data.allergens : undefined,
    notes: validation.data.notes,
    isAvailable: validation.data.isAvailable,
    isFeatured: validation.data.isFeatured,
    featuredPlacement: validation.data.isFeatured
      ? (existing.featuredPlacement ??
        (validation.data.image ? 'photographed' : 'print-list'))
      : undefined,
    displayOrder: validation.data.displayOrder,
    image: validation.data.image,
  };

  const nextItems = menu.items.map((item) => (item.id === itemId ? updated : item));

  return {
    ok: true,
    menu: {
      ...menu,
      items: nextItems,
    },
    entity: updated,
    message: `Saved changes to "${updated.name}".`,
  };
}

export function toggleMenuItemAvailabilityInCatalog(
  menu: RestaurantMenuData,
  itemId: string
): MenuItemMutationResult {
  const existing = menu.items.find(
    (item) => item.id === itemId && item.businessSlug === menu.businessSlug
  );
  if (!existing) {
    return {
      ok: false,
      fieldErrors: {},
      formError: 'Menu item not found.',
    };
  }

  const updated: MenuItem = {
    ...existing,
    isAvailable: !existing.isAvailable,
  };

  return {
    ok: true,
    menu: {
      ...menu,
      items: menu.items.map((item) => (item.id === itemId ? updated : item)),
    },
    entity: updated,
    message: updated.isAvailable
      ? `"${updated.name}" marked available.`
      : `"${updated.name}" marked unavailable.`,
  };
}

export function toggleMenuItemFeaturedInCatalog(
  menu: RestaurantMenuData,
  itemId: string
): MenuItemMutationResult {
  const existing = menu.items.find(
    (item) => item.id === itemId && item.businessSlug === menu.businessSlug
  );
  if (!existing) {
    return {
      ok: false,
      fieldErrors: {},
      formError: 'Menu item not found.',
    };
  }

  const nextFeatured = !existing.isFeatured;
  const updated: MenuItem = {
    ...existing,
    isFeatured: nextFeatured,
    featuredPlacement: nextFeatured
      ? (existing.featuredPlacement ?? (existing.image ? 'photographed' : 'print-list'))
      : undefined,
  };

  return {
    ok: true,
    menu: {
      ...menu,
      items: menu.items.map((item) => (item.id === itemId ? updated : item)),
    },
    entity: updated,
    message: updated.isFeatured
      ? updated.isAvailable
        ? `"${updated.name}" marked featured.`
        : `"${updated.name}" marked featured (paused on public highlights while unavailable).`
      : `Removed "${updated.name}" from featured dishes.`,
  };
}

export function deleteMenuItemFromCatalog(
  menu: RestaurantMenuData,
  itemId: string
): MenuDeletionResult | null {
  const existing = menu.items.find(
    (item) => item.id === itemId && item.businessSlug === menu.businessSlug
  );
  if (!existing) {
    return null;
  }

  return {
    ok: true,
    menu: {
      ...menu,
      items: menu.items.filter((item) => item.id !== itemId),
    },
    deletedItem: existing,
    message: `Removed "${existing.name}" from demonstration menu.`,
  };
}

export function createMenuCategoryInCatalog(
  menu: RestaurantMenuData,
  rawInput: unknown
): CategoryMutationResult {
  const validation = validateCategoryInput(
    rawInput,
    menu.categories,
    null,
    menu.businessSlug
  );
  if (!validation.ok) {
    return validation;
  }

  const existingIds = new Set(menu.categories.map((cat) => cat.id));
  const id = generateUniqueEntityId('cat', validation.data.name, existingIds);
  const slug = generateUniqueCategorySlug(validation.data.name, menu.categories);

  const created: MenuCategory = {
    id,
    businessSlug: validation.data.businessSlug,
    slug,
    name: validation.data.name,
    description: validation.data.description,
    displayOrder: validation.data.displayOrder,
    isVisible: validation.data.isVisible,
  };

  const nextCategories = [...menu.categories, created].sort(
    (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
  );

  return {
    ok: true,
    menu: {
      ...menu,
      categories: nextCategories,
    },
    entity: created,
    message: `Created category "${created.name}".`,
  };
}

export function updateMenuCategoryInCatalog(
  menu: RestaurantMenuData,
  categoryId: string,
  rawInput: unknown
): CategoryMutationResult {
  const existing = menu.categories.find(
    (cat) => cat.id === categoryId && cat.businessSlug === menu.businessSlug
  );
  if (!existing) {
    return {
      ok: false,
      fieldErrors: {},
      formError: 'Selected category could not be found in this workspace.',
    };
  }

  const validation = validateCategoryInput(
    rawInput,
    menu.categories,
    categoryId,
    menu.businessSlug
  );
  if (!validation.ok) {
    return validation;
  }

  const updated: MenuCategory = {
    ...existing,
    name: validation.data.name,
    description: validation.data.description,
    isVisible: validation.data.isVisible,
    displayOrder: validation.data.displayOrder,
  };

  const nextCategories = menu.categories
    .map((cat) => (cat.id === categoryId ? updated : cat))
    .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));

  return {
    ok: true,
    menu: {
      ...menu,
      categories: nextCategories,
    },
    entity: updated,
    message: `Updated category "${updated.name}".`,
  };
}

export function toggleMenuCategoryVisibilityInCatalog(
  menu: RestaurantMenuData,
  categoryId: string
): CategoryMutationResult {
  const existing = menu.categories.find(
    (cat) => cat.id === categoryId && cat.businessSlug === menu.businessSlug
  );
  if (!existing) {
    return {
      ok: false,
      fieldErrors: {},
      formError: 'Category not found.',
    };
  }

  const updated: MenuCategory = {
    ...existing,
    isVisible: !existing.isVisible,
  };

  return {
    ok: true,
    menu: {
      ...menu,
      categories: menu.categories.map((cat) => (cat.id === categoryId ? updated : cat)),
    },
    entity: updated,
    message: updated.isVisible
      ? `Category "${updated.name}" is now visible.`
      : `Category "${updated.name}" is now hidden.`,
  };
}

export function reorderMenuCategoryInCatalog(
  menu: RestaurantMenuData,
  categoryId: string,
  direction: 'up' | 'down'
): RestaurantMenuData {
  const ordered = [...menu.categories].sort(
    (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
  );
  const index = ordered.findIndex(
    (cat) => cat.id === categoryId && cat.businessSlug === menu.businessSlug
  );
  if (index === -1) {
    return menu;
  }

  const swapIndex = direction === 'up' ? index - 1 : index + 1;
  if (swapIndex < 0 || swapIndex >= ordered.length) {
    return menu;
  }

  const swapped = [...ordered];
  const current = swapped[index];
  const target = swapped[swapIndex];
  if (!current || !target) {
    return menu;
  }
  swapped[index] = target;
  swapped[swapIndex] = current;

  const normalized = swapped.map((cat, idx) => ({
    ...cat,
    displayOrder: idx + 1,
  }));

  return {
    ...menu,
    categories: normalized,
  };
}

export function deleteMenuCategoryFromCatalog(
  menu: RestaurantMenuData,
  categoryId: string
): CategoryDeletionResult {
  const existing = menu.categories.find(
    (cat) => cat.id === categoryId && cat.businessSlug === menu.businessSlug
  );
  if (!existing) {
    return {
      ok: false,
      assignedCount: 0,
      error: 'Selected category could not be found.',
    };
  }

  const assignedCount = menu.items.filter(
    (item) => item.categoryId === categoryId
  ).length;
  if (assignedCount > 0) {
    return {
      ok: false,
      assignedCount,
      error: `Cannot delete "${existing.name}" because ${assignedCount} menu ${assignedCount === 1 ? 'item is' : 'items are'} still assigned to it. Reassign those items to another category first.`,
    };
  }

  const remaining = menu.categories
    .filter((cat) => cat.id !== categoryId)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((cat, idx) => ({ ...cat, displayOrder: idx + 1 }));

  return {
    ok: true,
    menu: {
      ...menu,
      categories: remaining,
    },
    deletedCategory: existing,
    message: `Deleted empty category "${existing.name}".`,
  };
}
