import type { DietaryTag, MenuCategory, MenuItem, RestaurantMenuData } from './types';

export type MenuSortOption =
  'display-order' | 'category' | 'name-asc' | 'price-asc' | 'price-desc';

export type MenuAvailabilityFilter = 'all' | 'available' | 'unavailable';
export type MenuFeaturedFilter = 'all' | 'featured' | 'standard';

export interface MenuManagementFilterParams {
  query?: string;
  categorySlug?: string;
  availability?: MenuAvailabilityFilter;
  dietary?: readonly DietaryTag[];
  featured?: MenuFeaturedFilter;
  sortBy?: MenuSortOption;
}

export interface MenuItemMutationInput {
  businessSlug: string;
  name: string;
  description: string;
  categoryId: string;
  priceRupeesInput: string | number;
  dietaryTags: readonly DietaryTag[];
  allergensInput?: string;
  isAvailable: boolean;
  isFeatured: boolean;
  displayOrderInput: string | number;
  imageSrc?: string;
  notes?: string;
}

export interface CategoryMutationInput {
  businessSlug: string;
  name: string;
  description: string;
  isVisible: boolean;
  displayOrderInput: string | number;
}

export interface MenuValidationFailure {
  ok: false;
  fieldErrors: Record<string, string>;
  formError: string;
}

export interface MenuMutationSuccess<T> {
  ok: true;
  menu: RestaurantMenuData;
  entity: T;
  message: string;
}

export type MenuItemMutationResult =
  MenuMutationSuccess<MenuItem> | MenuValidationFailure;

export type CategoryMutationResult =
  MenuMutationSuccess<MenuCategory> | MenuValidationFailure;

export type CategoryDeletionResult =
  | {
      ok: true;
      menu: RestaurantMenuData;
      deletedCategory: MenuCategory;
      message: string;
    }
  | {
      ok: false;
      assignedCount: number;
      error: string;
    };

export interface MenuDeletionResult {
  ok: true;
  menu: RestaurantMenuData;
  deletedItem: MenuItem;
  message: string;
}
