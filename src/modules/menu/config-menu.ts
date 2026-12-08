import { getRestaurantConfig } from '@/core/tenant/resolve-tenant';
import type { MenuCategory, MenuItem, RestaurantMenuData } from './types';
import type { FeaturedMenuSections } from './queries';

/**
 * Extract menu configuration from restaurant config
 */
function extractMenuFromConfig(config: ReturnType<typeof getRestaurantConfig>): RestaurantMenuData | null {
  if (!config || !config.menu) {
    return null;
  }

  const { menu } = config;

  // Convert categories
  const categories: MenuCategory[] = menu.categories.map(cat => ({
    id: cat.id,
    businessSlug: config.business.slug,
    slug: cat.slug,
    name: cat.name,
    description: cat.description || '',
    displayOrder: cat.displayOrder,
    isVisible: cat.isVisible,
  }));

  // Convert items
  const items: MenuItem[] = menu.items.map(item => ({
    id: item.id,
    businessSlug: config.business.slug,
    categoryId: item.categoryId,
    name: item.name,
    description: item.description,
    pricePaise: item.pricePaise,
    dietaryTags: item.dietaryTags as readonly DietaryTag[],
    ingredients: item.ingredients,
    allergens: item.allergens,
    notes: item.notes,
    isAvailable: item.isAvailable,
    isFeatured: item.isFeatured,
    featuredPlacement: item.featuredPlacement,
    displayOrder: item.displayOrder,
    image: item.image,
  })) as MenuItem[];

  return {
    businessSlug: config.business.slug,
    currency: menu.currency,
    allergyDisclaimer: menu.allergyDisclaimer,
    categories,
    items,
  };
}

/**
 * Get restaurant menu data from new config system
 */
export function getRestaurantMenuFromConfig(slug: string): RestaurantMenuData | null {
  const config = getRestaurantConfig(slug);
  return extractMenuFromConfig(config);
}

/**
 * Get featured menu sections from new config system
 */
export function getFeaturedMenuSectionsFromConfig(slug: string): FeaturedMenuSections | null {
  const menu = getRestaurantMenuFromConfig(slug);
  if (!menu) {
    return null;
  }

  const categoryNamesById = Object.fromEntries(
    menu.categories.map((cat) => [cat.id, cat.name])
  );

  const featured = menu.items
    .filter((item) => item.isFeatured && item.isAvailable)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return {
    photographed: featured.filter((item) => item.featuredPlacement === 'photographed'),
    printList: featured.filter((item) => item.featuredPlacement === 'print-list'),
    categoryNamesById,
  };
}