import { describe, expect, it } from 'vitest';
import {
  areDietaryTagsCompatible,
  filterMenuItems,
  groupMenuItemsByCategory,
  isDietaryTag,
  normalizeSearchQuery,
  parseMenuSearchParams,
  resolveDietaryToggle,
} from '@/modules/menu/filters';
import { getFeaturedMenuSections, getRestaurantMenu } from '@/modules/menu/queries';

describe('restaurant menu dataset integrity', () => {
  it('resolves valid canonical menu data for saffron-and-salt and null for unknown slugs', () => {
    const menu = getRestaurantMenu('saffron-and-salt');
    expect(menu).not.toBeNull();
    expect(getRestaurantMenu('unknown-restaurant')).toBeNull();
    expect(getRestaurantMenu('INVALID_SLUG')).toBeNull();

    if (!menu) return;
    expect(menu.categories.length).toBeGreaterThanOrEqual(5);
    expect(menu.categories.length).toBeLessThanOrEqual(7);
    expect(menu.items.length).toBeGreaterThanOrEqual(25);
    expect(menu.items.length).toBeLessThanOrEqual(35);
  });

  it('enforces unique IDs, valid category links, integer non-negative prices, and consistent dietary tags', () => {
    const menu = getRestaurantMenu('saffron-and-salt');
    expect(menu).not.toBeNull();
    if (!menu) return;

    const categoryIds = new Set(menu.categories.map((c) => c.id));
    const categorySlugs = new Set(menu.categories.map((c) => c.slug));
    expect(categoryIds.size).toBe(menu.categories.length);
    expect(categorySlugs.size).toBe(menu.categories.length);

    const itemIds = new Set<string>();
    for (const item of menu.items) {
      expect(itemIds.has(item.id)).toBe(false);
      itemIds.add(item.id);

      expect(categoryIds.has(item.categoryId)).toBe(true);
      expect(Number.isInteger(item.pricePaise)).toBe(true);
      expect(item.pricePaise).toBeGreaterThanOrEqual(0);
      expect(item.dietaryTags.length).toBeGreaterThan(0);

      // Dietary consistency invariants
      if (item.dietaryTags.includes('non-veg')) {
        expect(item.dietaryTags.includes('veg')).toBe(false);
        expect(item.dietaryTags.includes('vegan')).toBe(false);
        expect(item.dietaryTags.includes('jain')).toBe(false);
      }
      if (item.dietaryTags.includes('vegan')) {
        expect(item.dietaryTags.includes('veg')).toBe(true);
        const allergensLower = (item.allergens ?? []).join(' ').toLowerCase();
        expect(allergensLower.includes('dairy')).toBe(false);
        expect(allergensLower.includes('eggs')).toBe(false);
      }
    }
  });

  it('keeps featured homepage items aligned with the canonical menu dataset', () => {
    const menu = getRestaurantMenu('saffron-and-salt');
    const featured = getFeaturedMenuSections('saffron-and-salt');
    expect(menu).not.toBeNull();
    expect(featured).not.toBeNull();
    if (!menu || !featured) return;

    const byId = new Map(menu.items.map((item) => [item.id, item]));
    for (const item of [...featured.photographed, ...featured.printList]) {
      const canonical = byId.get(item.id);
      expect(canonical).toBeDefined();
      expect(canonical?.pricePaise).toBe(item.pricePaise);
      expect(canonical?.isAvailable).toBe(true);
    }
  });
});

describe('menu search & dietary filtering behaviour', () => {
  it('normalizes search queries and validates dietary tags', () => {
    expect(normalizeSearchQuery('  Kaapi  ')).toBe('kaapi');
    expect(isDietaryTag('jain')).toBe(true);
    expect(isDietaryTag('keto')).toBe(false);
  });

  it('matches case-insensitively across dish name, description, ingredients, and category', () => {
    const menu = getRestaurantMenu('saffron-and-salt');
    expect(menu).not.toBeNull();
    if (!menu) return;

    // Ingredient match with whitespace & mixed case ("byadagi" is in ingredients/description)
    const chiliMatches = filterMenuItems(menu.items, menu.categories, {
      query: '  Byadagi ',
    });
    expect(chiliMatches.some((i) => i.id === 'dish-ghee-mushroom')).toBe(true);

    // Category name search match
    const coffeeMatches = filterMenuItems(menu.items, menu.categories, {
      query: 'Specialty Coffee',
    });
    expect(coffeeMatches.length).toBeGreaterThanOrEqual(5);
  });

  it('combines category, search, and multiple dietary filters with predictable AND semantics', () => {
    const menu = getRestaurantMenu('saffron-and-salt');
    expect(menu).not.toBeNull();
    if (!menu) return;

    const filtered = filterMenuItems(menu.items, menu.categories, {
      categorySlug: 'small-plates',
      dietary: ['vegan', 'jain'],
    });
    expect(filtered.length).toBe(2);
    expect(
      filtered.every(
        (i) => i.dietaryTags.includes('vegan') && i.dietaryTags.includes('jain')
      )
    ).toBe(true);

    const grouped = groupMenuItemsByCategory(filtered, menu.categories);
    expect(grouped.length).toBe(1);
    expect(grouped[0]?.category.slug).toBe('small-plates');
  });

  it('returns empty array for no-match searches or unknown category slugs', () => {
    const menu = getRestaurantMenu('saffron-and-salt');
    expect(menu).not.toBeNull();
    if (!menu) return;

    expect(
      filterMenuItems(menu.items, menu.categories, { query: 'nonexistent-truffle-pizza' })
    ).toEqual([]);
    expect(
      filterMenuItems(menu.items, menu.categories, { categorySlug: 'unknown-cat' })
    ).toEqual([]);
  });

  it('rejects contradictory dietary filter combinations and sanitizes malformed URL params', () => {
    const menu = getRestaurantMenu('saffron-and-salt');
    expect(menu).not.toBeNull();
    if (!menu) return;

    expect(areDietaryTagsCompatible(['veg', 'gluten-free'])).toBe(true);
    expect(areDietaryTagsCompatible(['non-veg', 'gluten-free'])).toBe(true);
    expect(areDietaryTagsCompatible(['non-veg', 'veg'])).toBe(false);
    expect(areDietaryTagsCompatible(['non-veg', 'vegan', 'jain'])).toBe(false);

    // Direct call with contradictory filters returns empty deterministically
    expect(
      filterMenuItems(menu.items, menu.categories, { dietary: ['non-veg', 'veg'] })
    ).toEqual([]);

    // Interactive toggle resolves mutual exclusion cleanly
    const switchedToNonVeg = resolveDietaryToggle(['veg', 'gluten-free'], 'non-veg');
    expect(switchedToNonVeg.tags).toEqual(['gluten-free', 'non-veg']);
    expect(switchedToNonVeg.notice).toBeTruthy();

    const switchedToVegan = resolveDietaryToggle(['non-veg'], 'vegan');
    expect(switchedToVegan.tags).toEqual(['vegan']);
    expect(switchedToVegan.notice).toBeTruthy();

    // Malformed query params are sanitized without crashing
    const longQuery = 'a'.repeat(140);
    const parsedMalformed = parseMenuSearchParams(
      {
        category: 'nonexistent-category',
        q: `\u0000${longQuery}`,
        dietary: 'veg,non-veg,keto,gluten-free,gluten-free',
      },
      menu.categories
    );
    expect(parsedMalformed.categorySlug).toBe('all');
    expect(parsedMalformed.query.length).toBe(80);
    expect(parsedMalformed.dietary).toEqual(['gluten-free']);
    expect(parsedMalformed.notice).toBeTruthy();

    // Array parameters are safely ignored
    const parsedArrays = parseMenuSearchParams(
      {
        category: ['small-plates', 'rice-breads'],
        q: ['dosa', 'kaapi'],
        dietary: ['veg', 'vegan'],
      },
      menu.categories
    );
    expect(parsedArrays.categorySlug).toBe('all');
    expect(parsedArrays.query).toBe('');
    expect(parsedArrays.dietary).toEqual([]);
    expect(parsedArrays.notice).toBeTruthy();
  });
});
