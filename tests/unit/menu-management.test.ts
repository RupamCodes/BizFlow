import { describe, expect, it } from 'vitest';
import { buildMenuSummary } from '@/modules/dashboard/demo-data';
import { listAllowedMenuImages } from '@/modules/menu/assets';
import {
  cloneRestaurantMenu,
  createMenuCategoryInCatalog,
  createMenuItemInCatalog,
  deleteMenuCategoryFromCatalog,
  deleteMenuItemFromCatalog,
  filterAndSortManagedMenuItems,
  getCategoryItemCounts,
  reorderMenuCategoryInCatalog,
  toggleMenuCategoryVisibilityInCatalog,
  toggleMenuItemAvailabilityInCatalog,
  toggleMenuItemFeaturedInCatalog,
  updateMenuCategoryInCatalog,
  updateMenuItemInCatalog,
} from '@/modules/menu/management';
import { getRestaurantMenu } from '@/modules/menu/queries';
import {
  formatPaiseToRupeesInput,
  parseInrRupeesToPaise,
} from '@/modules/menu/validation';

describe('INR currency parsing precision and guardrails', () => {
  it('converts rupee strings accurately to integer paise without floating-point drift', () => {
    expect(parseInrRupeesToPaise('0')).toEqual({ ok: true, paise: 0 });
    expect(parseInrRupeesToPaise('380')).toEqual({ ok: true, paise: 38000 });
    expect(parseInrRupeesToPaise('380.5')).toEqual({ ok: true, paise: 38050 });
    expect(parseInrRupeesToPaise('19.99')).toEqual({ ok: true, paise: 1999 });
    expect(parseInrRupeesToPaise('25000')).toEqual({ ok: true, paise: 2500000 });
    expect(formatPaiseToRupeesInput(38050)).toBe('380.50');
    expect(formatPaiseToRupeesInput(46000)).toBe('460');
  });

  it('rejects negative, NaN, Infinity, excess decimal precision, and extreme amounts', () => {
    expect(parseInrRupeesToPaise('').ok).toBe(false);
    expect(parseInrRupeesToPaise('-50').ok).toBe(false);
    expect(parseInrRupeesToPaise(Number.NaN).ok).toBe(false);
    expect(parseInrRupeesToPaise(Number.POSITIVE_INFINITY).ok).toBe(false);
    expect(parseInrRupeesToPaise('12.345').ok).toBe(false);
    expect(parseInrRupeesToPaise('1e3').ok).toBe(false);
    expect(parseInrRupeesToPaise('25000.01').ok).toBe(false);
    expect(parseInrRupeesToPaise('free').ok).toBe(false);
  });
});

describe('menu item management domain mutations & immutability', () => {
  it('clones catalog safely, creates unique items, and never mutates canonical demo dataset', () => {
    const canonical = getRestaurantMenu('saffron-and-salt');
    expect(canonical).not.toBeNull();
    if (!canonical) return;

    const baselineCount = canonical.items.length;
    const workspace = cloneRestaurantMenu(canonical);
    const allowedImages = listAllowedMenuImages('saffron-and-salt');
    expect(allowedImages.length).toBeGreaterThan(0);

    const firstCategory = workspace.categories[0];
    const firstAllowedImage = allowedImages[0];
    expect(firstCategory).toBeDefined();
    expect(firstAllowedImage).toBeDefined();
    if (!firstCategory || !firstAllowedImage) return;

    const created = createMenuItemInCatalog(workspace, {
      businessSlug: 'saffron-and-salt',
      name: 'Guntur Chilli Roast Paneer',
      description: 'Charcoal-seared cottage cheese brushed with Byadgi chilli butter.',
      categoryId: firstCategory.id,
      priceRupeesInput: '445.50',
      dietaryTags: ['veg', 'gluten-free'],
      allergensInput: 'Dairy, Dairy',
      isAvailable: true,
      isFeatured: true,
      displayOrderInput: '99',
      imageSrc: firstAllowedImage.image.src,
      notes: 'Evening kitchen special',
    });

    expect(created.ok).toBe(true);
    if (!created.ok) return;

    expect(created.entity.pricePaise).toBe(44550);
    expect(created.entity.allergens).toEqual(['Dairy']);
    expect(created.entity.image?.src).toBe(firstAllowedImage.image.src);
    expect(created.menu.items.length).toBe(baselineCount + 1);

    // Canonical source dataset remains untouched
    expect(getRestaurantMenu('saffron-and-salt')?.items.length).toBe(baselineCount);

    // Creating a second item with the same name produces a distinct ID
    const duplicateNamed = createMenuItemInCatalog(created.menu, {
      businessSlug: 'saffron-and-salt',
      name: 'Guntur Chilli Roast Paneer',
      description: 'Second plating style with crispy curry leaves and sea salt.',
      categoryId: firstCategory.id,
      priceRupeesInput: '455',
      dietaryTags: ['veg'],
      allergensInput: '',
      isAvailable: true,
      isFeatured: false,
      displayOrderInput: '100',
    });

    expect(duplicateNamed.ok).toBe(true);
    if (!duplicateNamed.ok) return;
    expect(duplicateNamed.entity.id).not.toBe(created.entity.id);
  });

  it('rejects unallowlisted image URLs, cross-tenant categories, and incompatible dietary tags', () => {
    const canonical = getRestaurantMenu('saffron-and-salt');
    expect(canonical).not.toBeNull();
    if (!canonical) return;

    const failed = createMenuItemInCatalog(cloneRestaurantMenu(canonical), {
      businessSlug: 'saffron-and-salt',
      name: 'X',
      description: 'Short',
      categoryId: 'cat-nonexistent',
      priceRupeesInput: '-10',
      dietaryTags: ['veg', 'non-veg'],
      allergensInput: 'Dairy',
      isAvailable: true,
      isFeatured: false,
      displayOrderInput: '0',
      imageSrc: 'https://untrusted.example/photo.jpg',
    });

    expect(failed.ok).toBe(false);
    if (failed.ok) return;
    expect(failed.fieldErrors.name).toBeDefined();
    expect(failed.fieldErrors.description).toBeDefined();
    expect(failed.fieldErrors.categoryId).toBeDefined();
    expect(failed.fieldErrors.priceRupeesInput).toBeDefined();
    expect(failed.fieldErrors.dietaryTags).toBeDefined();
    expect(failed.fieldErrors.displayOrderInput).toBeDefined();
    expect(failed.fieldErrors.imageSrc).toBeDefined();
  });

  it('supports editing, availability/featured toggles, deletion, and summary consistency', () => {
    const canonical = getRestaurantMenu('saffron-and-salt');
    expect(canonical).not.toBeNull();
    if (!canonical) return;

    const initialSummary = buildMenuSummary(canonical);
    const targetItem = canonical.items.find(
      (item) => item.isAvailable && item.isFeatured
    );
    expect(targetItem).toBeDefined();
    if (!targetItem) return;

    // Toggle availability off -> keeps featured flag, updates available summary count
    const toggledUnavailable = toggleMenuItemAvailabilityInCatalog(
      cloneRestaurantMenu(canonical),
      targetItem.id
    );
    expect(toggledUnavailable.ok).toBe(true);
    if (!toggledUnavailable.ok) return;
    expect(toggledUnavailable.entity.isAvailable).toBe(false);
    expect(toggledUnavailable.entity.isFeatured).toBe(true);

    const updatedSummary = buildMenuSummary(toggledUnavailable.menu);
    expect(updatedSummary.availableItems).toBe(initialSummary.availableItems - 1);
    expect(updatedSummary.unavailableItemNames).toContain(targetItem.name);

    // Edit price & category
    const secondCategory = canonical.categories[1];
    expect(secondCategory).toBeDefined();
    if (!secondCategory) return;

    const edited = updateMenuItemInCatalog(toggledUnavailable.menu, targetItem.id, {
      businessSlug: 'saffron-and-salt',
      name: `${targetItem.name} Reserve`,
      description: targetItem.description,
      categoryId: secondCategory.id,
      priceRupeesInput: '725',
      dietaryTags: targetItem.dietaryTags,
      allergensInput: (targetItem.allergens ?? []).join(', '),
      isAvailable: true,
      isFeatured: false,
      displayOrderInput: String(targetItem.displayOrder),
    });
    expect(edited.ok).toBe(true);
    if (!edited.ok) return;
    expect(edited.entity.pricePaise).toBe(72500);
    expect(edited.entity.categoryId).toBe(secondCategory.id);
    expect(edited.entity.isFeatured).toBe(false);

    // Toggle featured back on
    const toggledFeatured = toggleMenuItemFeaturedInCatalog(edited.menu, targetItem.id);
    expect(toggledFeatured.ok).toBe(true);
    if (!toggledFeatured.ok) return;
    expect(toggledFeatured.entity.isFeatured).toBe(true);

    // Delete item
    const deleted = deleteMenuItemFromCatalog(toggledFeatured.menu, targetItem.id);
    expect(deleted).not.toBeNull();
    if (!deleted) return;
    expect(deleted.menu.items.length).toBe(canonical.items.length - 1);
  });

  it('filters and sorts managed items accurately across operational criteria', () => {
    const canonical = getRestaurantMenu('saffron-and-salt');
    expect(canonical).not.toBeNull();
    if (!canonical) return;

    const unavailableOnly = filterAndSortManagedMenuItems(
      canonical.items,
      canonical.categories,
      { availability: 'unavailable', sortBy: 'name-asc' }
    );
    expect(unavailableOnly.length).toBe(2);
    expect(unavailableOnly.every((item) => !item.isAvailable)).toBe(true);

    const priceSortedDesc = filterAndSortManagedMenuItems(
      canonical.items,
      canonical.categories,
      { sortBy: 'price-desc' }
    );
    for (let i = 1; i < priceSortedDesc.length; i += 1) {
      const prev = priceSortedDesc[i - 1];
      const curr = priceSortedDesc[i];
      if (!prev || !curr) continue;
      expect(prev.pricePaise).toBeGreaterThanOrEqual(curr.pricePaise);
    }
  });
});

describe('menu category management and non-empty deletion safeguard', () => {
  it('blocks deleting non-empty categories and permits deletion once items are reassigned', () => {
    const canonical = getRestaurantMenu('saffron-and-salt');
    expect(canonical).not.toBeNull();
    if (!canonical) return;

    // 1. Create a new category
    const createdCat = createMenuCategoryInCatalog(cloneRestaurantMenu(canonical), {
      businessSlug: 'saffron-and-salt',
      name: 'Evening Bar Bites',
      description: 'Lightly spiced accompaniments served after sunset.',
      isVisible: true,
      displayOrderInput: '7',
    });
    expect(createdCat.ok).toBe(true);
    if (!createdCat.ok) return;

    // 2. Reject case-insensitive duplicate category names
    const dupCat = createMenuCategoryInCatalog(createdCat.menu, {
      businessSlug: 'saffron-and-salt',
      name: '  evening bar bites ',
      description: 'Duplicate name should be rejected.',
      isVisible: true,
      displayOrderInput: '8',
    });
    expect(dupCat.ok).toBe(false);

    // 3. Assign one new item to the new category
    const assigned = createMenuItemInCatalog(createdCat.menu, {
      businessSlug: 'saffron-and-salt',
      name: 'Lotus Stem Crisps',
      description: 'Tossed with tellicherry pepper, sea salt, and toasted sesame.',
      categoryId: createdCat.entity.id,
      priceRupeesInput: '310',
      dietaryTags: ['veg', 'vegan', 'gluten-free'],
      allergensInput: 'Sesame',
      isAvailable: true,
      isFeatured: false,
      displayOrderInput: '1',
    });
    expect(assigned.ok).toBe(true);
    if (!assigned.ok) return;

    const countsBefore = getCategoryItemCounts(assigned.menu.items);
    expect(countsBefore.get(createdCat.entity.id)).toBe(1);

    // 4. Deleting while non-empty must fail safely
    const blockedDelete = deleteMenuCategoryFromCatalog(
      assigned.menu,
      createdCat.entity.id
    );
    expect(blockedDelete.ok).toBe(false);
    if (blockedDelete.ok) return;
    expect(blockedDelete.assignedCount).toBe(1);

    // 5. Reassign item to first category and toggle visibility/order/rename
    const targetCategory = assigned.menu.categories[0];
    expect(targetCategory).toBeDefined();
    if (!targetCategory) return;

    const reassigned = updateMenuItemInCatalog(assigned.menu, assigned.entity.id, {
      businessSlug: 'saffron-and-salt',
      name: assigned.entity.name,
      description: assigned.entity.description,
      categoryId: targetCategory.id,
      priceRupeesInput: '310',
      dietaryTags: assigned.entity.dietaryTags,
      allergensInput: 'Sesame',
      isAvailable: true,
      isFeatured: false,
      displayOrderInput: '1',
    });
    expect(reassigned.ok).toBe(true);
    if (!reassigned.ok) return;

    const toggledVis = toggleMenuCategoryVisibilityInCatalog(
      reassigned.menu,
      createdCat.entity.id
    );
    expect(toggledVis.ok).toBe(true);
    if (!toggledVis.ok) return;
    expect(toggledVis.entity.isVisible).toBe(false);

    const editedCat = updateMenuCategoryInCatalog(toggledVis.menu, createdCat.entity.id, {
      businessSlug: 'saffron-and-salt',
      name: 'Twilight Morsels',
      description: 'Curated tasting portions served from 6 PM.',
      isVisible: false,
      displayOrderInput: '7',
    });
    expect(editedCat.ok).toBe(true);
    if (!editedCat.ok) return;

    const reordered = reorderMenuCategoryInCatalog(
      editedCat.menu,
      createdCat.entity.id,
      'up'
    );
    const movedIndex = reordered.categories.findIndex(
      (cat) => cat.id === createdCat.entity.id
    );
    expect(movedIndex).toBe(reordered.categories.length - 2);

    // 6. Deleting empty category now succeeds
    const allowedDelete = deleteMenuCategoryFromCatalog(reordered, createdCat.entity.id);
    expect(allowedDelete.ok).toBe(true);
  });
});
