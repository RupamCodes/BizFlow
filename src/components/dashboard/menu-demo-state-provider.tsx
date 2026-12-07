'use client';

import * as React from 'react';
import { buildMenuSummary } from '@/modules/dashboard/demo-data';
import type { DashboardMenuSummary } from '@/modules/dashboard/types';
import {
  cloneRestaurantMenu,
  createMenuCategoryInCatalog,
  createMenuItemInCatalog,
  deleteMenuCategoryFromCatalog,
  deleteMenuItemFromCatalog,
  reorderMenuCategoryInCatalog,
  toggleMenuCategoryVisibilityInCatalog,
  toggleMenuItemAvailabilityInCatalog,
  toggleMenuItemFeaturedInCatalog,
  updateMenuCategoryInCatalog,
  updateMenuItemInCatalog,
} from '@/modules/menu/management';
import type {
  CategoryDeletionResult,
  CategoryMutationInput,
  CategoryMutationResult,
  MenuDeletionResult,
  MenuItemMutationInput,
  MenuItemMutationResult,
} from '@/modules/menu/management-types';
import type { RestaurantMenuData } from '@/modules/menu/types';

interface MenuDemoReducerState {
  initialMenu: RestaurantMenuData;
  menu: RestaurantMenuData;
  isModified: boolean;
  revision: number;
  lastActionMessage: string | null;
}

type MenuDemoAction =
  | { type: 'APPLY_MENU'; menu: RestaurantMenuData; message: string }
  | { type: 'RESET_CATALOG' }
  | { type: 'REHYDRATE_INITIAL'; initialMenu: RestaurantMenuData };

function createInitialState(initialMenu: RestaurantMenuData): MenuDemoReducerState {
  const cloned = cloneRestaurantMenu(initialMenu);
  return {
    initialMenu: cloned,
    menu: cloneRestaurantMenu(cloned),
    isModified: false,
    revision: 0,
    lastActionMessage: null,
  };
}

function menuDemoReducer(
  state: MenuDemoReducerState,
  action: MenuDemoAction
): MenuDemoReducerState {
  switch (action.type) {
    case 'APPLY_MENU':
      return {
        ...state,
        menu: action.menu,
        isModified: true,
        revision: state.revision + 1,
        lastActionMessage: action.message,
      };
    case 'RESET_CATALOG':
      return {
        ...state,
        menu: cloneRestaurantMenu(state.initialMenu),
        isModified: false,
        revision: state.revision + 1,
        lastActionMessage: 'Restored original Saffron & Salt demonstration catalog.',
      };
    case 'REHYDRATE_INITIAL':
      return createInitialState(action.initialMenu);
    default:
      return state;
  }
}

export interface MenuDemoStateContextValue {
  businessSlug: string;
  menu: RestaurantMenuData;
  initialMenu: RestaurantMenuData;
  menuSummary: DashboardMenuSummary;
  isModified: boolean;
  revision: number;
  lastActionMessage: string | null;
  createItem: (input: MenuItemMutationInput) => MenuItemMutationResult;
  updateItem: (itemId: string, input: MenuItemMutationInput) => MenuItemMutationResult;
  toggleItemAvailability: (itemId: string) => MenuItemMutationResult;
  toggleItemFeatured: (itemId: string) => MenuItemMutationResult;
  deleteItem: (itemId: string) => MenuDeletionResult | null;
  createCategory: (input: CategoryMutationInput) => CategoryMutationResult;
  updateCategory: (
    categoryId: string,
    input: CategoryMutationInput
  ) => CategoryMutationResult;
  toggleCategoryVisibility: (categoryId: string) => CategoryMutationResult;
  reorderCategory: (categoryId: string, direction: 'up' | 'down') => void;
  deleteCategory: (categoryId: string) => CategoryDeletionResult;
  resetCatalog: () => void;
}

const MenuDemoStateContext = React.createContext<MenuDemoStateContextValue | null>(null);

export interface MenuDemoStateProviderProps {
  initialMenu: RestaurantMenuData;
  children: React.ReactNode;
}

export function MenuDemoStateProvider({
  initialMenu,
  children,
}: MenuDemoStateProviderProps) {
  const [state, dispatch] = React.useReducer(
    menuDemoReducer,
    initialMenu,
    createInitialState
  );

  // Keep a synchronous ref mirror so back-to-back mutations in one handler never read stale menu state.
  const latestMenuRef = React.useRef<RestaurantMenuData>(state.menu);

  React.useEffect(() => {
    latestMenuRef.current = state.menu;
  }, [state.menu]);

  React.useEffect(() => {
    if (initialMenu.businessSlug !== state.initialMenu.businessSlug) {
      dispatch({ type: 'REHYDRATE_INITIAL', initialMenu });
    }
  }, [initialMenu, state.initialMenu.businessSlug]);

  const menuSummary = React.useMemo(() => buildMenuSummary(state.menu), [state.menu]);

  const commitMenu = React.useCallback(
    (nextMenu: RestaurantMenuData, message: string) => {
      latestMenuRef.current = nextMenu;
      dispatch({ type: 'APPLY_MENU', menu: nextMenu, message });
    },
    []
  );

  const createItem = React.useCallback(
    (input: MenuItemMutationInput): MenuItemMutationResult => {
      const result = createMenuItemInCatalog(latestMenuRef.current, input);
      if (result.ok) {
        commitMenu(result.menu, result.message);
      }
      return result;
    },
    [commitMenu]
  );

  const updateItem = React.useCallback(
    (itemId: string, input: MenuItemMutationInput): MenuItemMutationResult => {
      const result = updateMenuItemInCatalog(latestMenuRef.current, itemId, input);
      if (result.ok) {
        commitMenu(result.menu, result.message);
      }
      return result;
    },
    [commitMenu]
  );

  const toggleItemAvailability = React.useCallback(
    (itemId: string): MenuItemMutationResult => {
      const result = toggleMenuItemAvailabilityInCatalog(latestMenuRef.current, itemId);
      if (result.ok) {
        commitMenu(result.menu, result.message);
      }
      return result;
    },
    [commitMenu]
  );

  const toggleItemFeatured = React.useCallback(
    (itemId: string): MenuItemMutationResult => {
      const result = toggleMenuItemFeaturedInCatalog(latestMenuRef.current, itemId);
      if (result.ok) {
        commitMenu(result.menu, result.message);
      }
      return result;
    },
    [commitMenu]
  );

  const deleteItem = React.useCallback(
    (itemId: string): MenuDeletionResult | null => {
      const result = deleteMenuItemFromCatalog(latestMenuRef.current, itemId);
      if (result) {
        commitMenu(result.menu, result.message);
      }
      return result;
    },
    [commitMenu]
  );

  const createCategory = React.useCallback(
    (input: CategoryMutationInput): CategoryMutationResult => {
      const result = createMenuCategoryInCatalog(latestMenuRef.current, input);
      if (result.ok) {
        commitMenu(result.menu, result.message);
      }
      return result;
    },
    [commitMenu]
  );

  const updateCategory = React.useCallback(
    (categoryId: string, input: CategoryMutationInput): CategoryMutationResult => {
      const result = updateMenuCategoryInCatalog(
        latestMenuRef.current,
        categoryId,
        input
      );
      if (result.ok) {
        commitMenu(result.menu, result.message);
      }
      return result;
    },
    [commitMenu]
  );

  const toggleCategoryVisibility = React.useCallback(
    (categoryId: string): CategoryMutationResult => {
      const result = toggleMenuCategoryVisibilityInCatalog(
        latestMenuRef.current,
        categoryId
      );
      if (result.ok) {
        commitMenu(result.menu, result.message);
      }
      return result;
    },
    [commitMenu]
  );

  const reorderCategory = React.useCallback(
    (categoryId: string, direction: 'up' | 'down') => {
      const nextMenu = reorderMenuCategoryInCatalog(
        latestMenuRef.current,
        categoryId,
        direction
      );
      if (nextMenu !== latestMenuRef.current) {
        const target = nextMenu.categories.find((c) => c.id === categoryId);
        commitMenu(
          nextMenu,
          target ? `Moved "${target.name}" ${direction}.` : 'Reordered categories.'
        );
      }
    },
    [commitMenu]
  );

  const deleteCategory = React.useCallback(
    (categoryId: string): CategoryDeletionResult => {
      const result = deleteMenuCategoryFromCatalog(latestMenuRef.current, categoryId);
      if (result.ok) {
        commitMenu(result.menu, result.message);
      }
      return result;
    },
    [commitMenu]
  );

  const resetCatalog = React.useCallback(() => {
    latestMenuRef.current = cloneRestaurantMenu(state.initialMenu);
    dispatch({ type: 'RESET_CATALOG' });
  }, [state.initialMenu]);

  const value = React.useMemo<MenuDemoStateContextValue>(
    () => ({
      businessSlug: state.menu.businessSlug,
      menu: state.menu,
      initialMenu: state.initialMenu,
      menuSummary,
      isModified: state.isModified,
      revision: state.revision,
      lastActionMessage: state.lastActionMessage,
      createItem,
      updateItem,
      toggleItemAvailability,
      toggleItemFeatured,
      deleteItem,
      createCategory,
      updateCategory,
      toggleCategoryVisibility,
      reorderCategory,
      deleteCategory,
      resetCatalog,
    }),
    [
      state.menu,
      state.initialMenu,
      state.isModified,
      state.revision,
      state.lastActionMessage,
      menuSummary,
      createItem,
      updateItem,
      toggleItemAvailability,
      toggleItemFeatured,
      deleteItem,
      createCategory,
      updateCategory,
      toggleCategoryVisibility,
      reorderCategory,
      deleteCategory,
      resetCatalog,
    ]
  );

  return (
    <MenuDemoStateContext.Provider value={value}>
      {children}
    </MenuDemoStateContext.Provider>
  );
}

export function useMenuDemoState(): MenuDemoStateContextValue {
  const ctx = React.useContext(MenuDemoStateContext);
  if (!ctx) {
    throw new Error('useMenuDemoState must be used within a MenuDemoStateProvider.');
  }
  return ctx;
}
