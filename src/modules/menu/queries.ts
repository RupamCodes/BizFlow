import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';
import { getRestaurantMenuFromConfig, getFeaturedMenuSectionsFromConfig } from './config-menu';
import { DEMO_MENU_BY_SLUG } from './demo-menu';
import type { MenuItem, RestaurantMenuData } from './types';

/**
 * Canonical menu query layer.
 * Returns structured demonstration menu data today; designed to be swapped
 * with Supabase-backed tenant queries in Phase 05.
 *
 * Now uses the new validated configuration system as the primary source,
 * with fallback to the legacy demo data for backward compatibility.
 */
export function getRestaurantMenu(slug: string): RestaurantMenuData | null {
  const tenant = resolveTenantBySlug(slug);
  if (!tenant) {
    return null;
  }

  // Try new config system first
  const configMenu = getRestaurantMenuFromConfig(slug);
  if (configMenu) {
    return configMenu;
  }

  // Fallback to legacy demo data
  return DEMO_MENU_BY_SLUG[tenant.slug] ?? null;
}

export interface FeaturedMenuSections {
  photographed: readonly MenuItem[];
  printList: readonly MenuItem[];
  categoryNamesById: Readonly<Record<string, string>>;
}

export function getFeaturedMenuSections(slug: string): FeaturedMenuSections | null {
  // Try new config system first
  const configFeatured = getFeaturedMenuSectionsFromConfig(slug);
  if (configFeatured) {
    return configFeatured;
  }

  // Fallback to legacy demo data
  const menu = getRestaurantMenu(slug);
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