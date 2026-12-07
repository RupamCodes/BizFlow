'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ExternalLink,
  FolderKanban,
  Pencil,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Star,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { DashboardPageHeader } from '@/components/dashboard/dashboard-shell';
import { useMenuDemoState } from '@/components/dashboard/menu-demo-state-provider';
import { MenuItemFormSheet } from '@/components/dashboard/menu-item-form-sheet';
import { AnimatedNumber } from '@/components/motion/kinetic-primitives';
import { Alert } from '@/components/ui/alert';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Surface } from '@/components/ui/surface';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/cn';
import { formatInrFromPaise } from '@/lib/currency';
import { filterAndSortManagedMenuItems } from '@/modules/menu/management';
import type {
  MenuAvailabilityFilter,
  MenuFeaturedFilter,
  MenuSortOption,
} from '@/modules/menu/management-types';
import {
  DIETARY_TAG_META,
  DIETARY_TAG_ORDER,
  type DietaryTag,
  type MenuItem,
} from '@/modules/menu/types';

export interface MenuManagerWorkspaceProps {
  initialCategorySlug?: string;
}

export function MenuManagerWorkspace({
  initialCategorySlug = 'all',
}: MenuManagerWorkspaceProps) {
  const {
    businessSlug,
    menu,
    menuSummary,
    isModified,
    revision,
    lastActionMessage,
    toggleItemAvailability,
    toggleItemFeatured,
    deleteItem,
    resetCatalog,
  } = useMenuDemoState();

  const validInitialCategory = React.useMemo(() => {
    if (
      initialCategorySlug &&
      initialCategorySlug !== 'all' &&
      menu.categories.some((c) => c.slug === initialCategorySlug)
    ) {
      return initialCategorySlug;
    }
    return 'all';
  }, [initialCategorySlug, menu.categories]);

  const [query, setQuery] = React.useState('');
  const [categorySlug, setCategorySlug] = React.useState(validInitialCategory);
  const [availabilityFilter, setAvailabilityFilter] =
    React.useState<MenuAvailabilityFilter>('all');
  const [featuredFilter, setFeaturedFilter] = React.useState<MenuFeaturedFilter>('all');
  const [selectedDietary, setSelectedDietary] = React.useState<readonly DietaryTag[]>([]);
  const [sortBy, setSortBy] = React.useState<MenuSortOption>('category');

  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<MenuItem | null>(null);
  const [deletingItem, setDeletingItem] = React.useState<MenuItem | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = React.useState(false);
  const [dismissedRevision, setDismissedRevision] = React.useState<number | null>(null);

  const statusFeedback = dismissedRevision === revision ? null : lastActionMessage;

  const orderedCategories = React.useMemo(
    () =>
      [...menu.categories].sort(
        (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
      ),
    [menu.categories]
  );

  const categoryById = React.useMemo(
    () => new Map(menu.categories.map((cat) => [cat.id, cat])),
    [menu.categories]
  );

  const itemCountByCategory = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const item of menu.items) {
      map.set(item.categoryId, (map.get(item.categoryId) ?? 0) + 1);
    }
    return map;
  }, [menu.items]);

  const filteredItems = React.useMemo(
    () =>
      filterAndSortManagedMenuItems(menu.items, menu.categories, {
        query,
        categorySlug,
        availability: availabilityFilter,
        featured: featuredFilter,
        dietary: selectedDietary,
        sortBy,
      }),
    [
      menu.items,
      menu.categories,
      query,
      categorySlug,
      availabilityFilter,
      featuredFilter,
      selectedDietary,
      sortBy,
    ]
  );

  const hasActiveFilters =
    query.trim().length > 0 ||
    categorySlug !== 'all' ||
    availabilityFilter !== 'all' ||
    featuredFilter !== 'all' ||
    selectedDietary.length > 0;

  const clearAllFilters = () => {
    setQuery('');
    setCategorySlug('all');
    setAvailabilityFilter('all');
    setFeaturedFilter('all');
    setSelectedDietary([]);
  };

  const toggleDietaryFilter = (tag: DietaryTag) => {
    setSelectedDietary((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const openCreateSheet = () => {
    setEditingItem(null);
    setSheetOpen(true);
  };

  const openEditSheet = (item: MenuItem) => {
    setEditingItem(item);
    setSheetOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    deleteItem(deletingItem.id);
    setDeletingItem(null);
  };

  const handleConfirmReset = () => {
    resetCatalog();
    setResetDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        as="h1"
        eyebrow="Catalog Workbench · INR Paise Ledger"
        title="Menu Manager"
        description="Curate Saffron & Salt plates, pricing, dietary profiles, and instant 86’d availability."
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/menu/categories">
                <FolderKanban aria-hidden="true" />
                <span>Manage Categories</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/menu/qr">
                <QrCode aria-hidden="true" />
                <span>Menu QR Code</span>
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link
                href={`/s/${businessSlug}/menu`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink aria-hidden="true" />
                <span>Public Menu</span>
              </Link>
            </Button>
            <Button variant="primary" size="sm" onClick={openCreateSheet}>
              <Plus aria-hidden="true" />
              <span>Add Item</span>
            </Button>
          </>
        }
      />

      <Alert variant="info" title="Temporary Demonstration Workspace">
        Edits update your active workspace session in memory (syncing sidebar badges and
        Overview readiness) and clear on full reload. Public{' '}
        <code className="font-[family-name:var(--font-mono)] text-[11px]">
          /s/{businessSlug}/menu
        </code>{' '}
        reads the canonical snapshot until Phase 05 backend persistence lands.
      </Alert>

      {/* Architectural Horizontal Telemetry Ribbon */}
      <section
        aria-label="Catalog operational summary"
        className="grid grid-cols-2 divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] sm:grid-cols-5 sm:divide-x sm:divide-y-0"
      >
        <div className="px-4 py-3.5">
          <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
            Total Dishes
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--text-primary)]">
            <AnimatedNumber value={menuSummary.totalItems} />
          </p>
        </div>
        <div className="border-l border-[var(--border-subtle)] px-4 py-3.5 sm:border-l-0">
          <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
            Available Today
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--status-success-fg)]">
            <AnimatedNumber value={menuSummary.availableItems} />
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
            86’d / Off
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--accent-secondary)]">
            <AnimatedNumber value={menuSummary.unavailableItems} />
          </p>
        </div>
        <div className="border-l border-[var(--border-subtle)] px-4 py-3.5 sm:border-l-0">
          <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
            Signatures
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--text-primary)]">
            <AnimatedNumber value={menuSummary.featuredItemsCount} />
          </p>
        </div>
        <div className="col-span-2 px-4 py-3.5 sm:col-span-1">
          <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
            Visible Sections
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {menuSummary.visibleCategoriesCount}/{menuSummary.totalCategoriesCount}
          </p>
        </div>
      </section>

      {/* Session Reset / Feedback Strip */}
      {isModified || statusFeedback ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
            {isModified ? (
              <StatusBadge variant="info">Modified in session</StatusBadge>
            ) : null}
            <span className="font-medium text-[var(--text-primary)]">
              {statusFeedback ?? 'Catalog reflects active workspace edits.'}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {isModified ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setResetDialogOpen(true)}
              >
                <RotateCcw aria-hidden="true" />
                <span>Reset to Original Catalog</span>
              </Button>
            ) : null}
            {statusFeedback ? (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Dismiss notification"
                onClick={() => setDismissedRevision(revision)}
              >
                <X aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Dual-Pane Workbench: Sticky Category Navigator + Catalog Ledger */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start">
        {/* Category Navigator */}
        <aside
          aria-label="Menu section navigator"
          className="lg:sticky lg:top-[calc(var(--topbar-height)+1rem)]"
        >
          <Surface padding="sm" className="space-y-3">
            <div className="flex items-center justify-between px-1.5">
              <h2 className="font-[family-name:var(--font-mono)] text-[10px] font-semibold tracking-[0.14em] text-[var(--text-muted)] uppercase">
                Collections
              </h2>
              <Link
                href="/dashboard/menu/categories"
                className="font-[family-name:var(--font-mono)] text-[10px] font-medium text-[var(--accent-primary)] hover:underline"
              >
                Edit lanes
              </Link>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              <button
                type="button"
                aria-pressed={categorySlug === 'all'}
                onClick={() => setCategorySlug('all')}
                className={cn(
                  'flex shrink-0 cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-md)] px-3 py-2 text-left text-xs font-medium transition-colors lg:w-full',
                  categorySlug === 'all'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                )}
              >
                <span className="truncate">All Dishes</span>
                <span className="font-[family-name:var(--font-mono)] text-[11px] opacity-80 tabular-nums">
                  {menuSummary.totalItems}
                </span>
              </button>

              {orderedCategories.map((cat) => {
                const active = categorySlug === cat.slug;
                const count = itemCountByCategory.get(cat.id) ?? 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategorySlug(cat.slug)}
                    className={cn(
                      'flex shrink-0 cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-md)] px-3 py-2 text-left text-xs font-medium transition-colors lg:w-full',
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'size-1.5 shrink-0 rounded-full',
                          cat.isVisible
                            ? active
                              ? 'bg-[#8ED5AD]'
                              : 'bg-[var(--accent-primary)]'
                            : 'bg-[var(--text-disabled)]'
                        )}
                      />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-[11px] opacity-80 tabular-nums">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </Surface>
        </aside>

        {/* Main Filter Command Bar + Custom Culinary Ledger Rows */}
        <div className="min-w-0 space-y-4">
          <Surface padding="md" className="space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <label htmlFor="menu-manager-search" className="sr-only">
                  Search menu items
                </label>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--text-muted)]"
                />
                <Input
                  id="menu-manager-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search dishes, spices, notes, allergens..."
                  className="pr-9 pl-9"
                />
                {query.length > 0 ? (
                  <button
                    type="button"
                    aria-label="Clear search query"
                    onClick={() => setQuery('')}
                    className="absolute top-1/2 right-2.5 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                  >
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                ) : null}
              </div>

              <div className="md:col-span-3">
                <Select value={categorySlug} onValueChange={setCategorySlug}>
                  <SelectTrigger aria-label="Filter by category">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {orderedCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.slug}>
                        {cat.name}
                        {!cat.isVisible ? ' (Hidden)' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:col-span-4">
                <Select
                  value={availabilityFilter}
                  onValueChange={(value) =>
                    setAvailabilityFilter(value as MenuAvailabilityFilter)
                  }
                >
                  <SelectTrigger aria-label="Filter by availability">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="available">Available Only</SelectItem>
                    <SelectItem value="unavailable">Unavailable Only</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={featuredFilter}
                  onValueChange={(value) =>
                    setFeaturedFilter(value as MenuFeaturedFilter)
                  }
                >
                  <SelectTrigger aria-label="Filter by highlight status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Dishes</SelectItem>
                    <SelectItem value="featured">Featured Only</SelectItem>
                    <SelectItem value="standard">Standard Only</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={sortBy}
                  onValueChange={(value) => setSortBy(value as MenuSortOption)}
                >
                  <SelectTrigger
                    aria-label="Sort menu items"
                    className="col-span-2 sm:col-span-1"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="category">Sort: Category</SelectItem>
                    <SelectItem value="display-order">Sort: Display Order</SelectItem>
                    <SelectItem value="name-asc">Sort: Name (A–Z)</SelectItem>
                    <SelectItem value="price-asc">Sort: Price Low–High</SelectItem>
                    <SelectItem value="price-desc">Sort: Price High–Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter by dietary tag"
              >
                <span className="mr-1 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                  Dietary:
                </span>
                {DIETARY_TAG_ORDER.map((tag) => {
                  const active = selectedDietary.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleDietaryFilter(tag)}
                      className={cn(
                        'inline-flex h-7 cursor-pointer items-center rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium transition-colors',
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      )}
                    >
                      {DIETARY_TAG_META[tag].shortLabel}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-[family-name:var(--font-mono)] text-[var(--text-secondary)] tabular-nums">
                  Showing {filteredItems.length} of {menu.items.length} items
                </span>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="cursor-pointer font-semibold text-[var(--accent-secondary)] hover:underline"
                  >
                    Clear filters
                  </button>
                ) : null}
              </div>
            </div>
          </Surface>

          {/* Custom Operational Catalog Ledger */}
          {filteredItems.length === 0 ? (
            menu.items.length === 0 ? (
              <EmptyState
                icon={<UtensilsCrossed aria-hidden="true" className="size-5" />}
                title="No menu items in this workspace"
                description="Add a dish to begin building your demonstration restaurant catalog."
                action={
                  <Button variant="primary" size="sm" onClick={openCreateSheet}>
                    <Plus aria-hidden="true" />
                    <span>Add First Item</span>
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={<Search aria-hidden="true" className="size-5" />}
                title="No dishes match your active filters"
                description="Try clearing the search query, category filter, or dietary constraints."
                action={
                  <Button variant="outline" size="sm" onClick={clearAllFilters}>
                    Clear all filters
                  </Button>
                }
              />
            )
          ) : (
            <div
              role="list"
              aria-label="Saffron and Salt menu catalog items"
              className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            >
              {filteredItems.map((item, idx) => {
                const categoryName =
                  categoryById.get(item.categoryId)?.name ?? 'Uncategorized';
                const indexCode = String(idx + 1).padStart(2, '0');
                return (
                  <article
                    key={item.id}
                    role="listitem"
                    className={cn(
                      'catalog-row grid grid-cols-1 gap-4 p-4 transition-colors hover:bg-[var(--bg-canvas)]/60 sm:grid-cols-[64px_minmax(0,1fr)_auto] sm:items-center sm:px-5 sm:py-4',
                      !item.isAvailable && 'bg-[var(--bg-muted)]/35'
                    )}
                  >
                    {/* Visual Thumbnail or Editorial Index Stamp */}
                    <div className="flex items-center gap-3 sm:block">
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-muted)] sm:size-16">
                        {item.image ? (
                          <Image
                            src={item.image.src}
                            alt={item.image.alt}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex size-full flex-col items-center justify-center bg-[var(--bg-rail)] p-1 text-center">
                            <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[var(--accent-secondary)]">
                              #{indexCode}
                            </span>
                            <span className="font-[family-name:var(--font-serif-accent)] text-lg leading-none font-medium text-[var(--text-primary)]">
                              {item.name.slice(0, 2)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 sm:hidden">
                        <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
                          {categoryName}
                        </p>
                        <button
                          type="button"
                          onClick={() => openEditSheet(item)}
                          aria-label={`Edit ${item.name}`}
                          className="cursor-pointer text-left font-[family-name:var(--font-display)] text-base font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                        >
                          {item.name}
                        </button>
                      </div>
                    </div>

                    {/* Dish Copy & Dietary Metadata */}
                    <div className="min-w-0 space-y-1.5">
                      <div className="hidden flex-wrap items-center gap-2 sm:flex">
                        <span className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-wider text-[var(--accent-secondary)] uppercase">
                          {categoryName}
                        </span>
                        <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                          · Order #{item.displayOrder}
                        </span>
                        {!item.isAvailable ? (
                          <StatusBadge variant="warning">86’d Today</StatusBadge>
                        ) : null}
                      </div>

                      <h2 className="hidden sm:block">
                        <button
                          type="button"
                          onClick={() => openEditSheet(item)}
                          aria-label={`Edit ${item.name}`}
                          className="cursor-pointer text-left font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)]"
                        >
                          {item.name}
                        </button>
                      </h2>

                      <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {item.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-[11px] text-[var(--text-muted)]">
                        <span className="font-medium text-[var(--text-secondary)]">
                          {item.dietaryTags
                            .map((t) => DIETARY_TAG_META[t].shortLabel)
                            .join(' · ')}
                        </span>
                        {item.allergens?.length ? (
                          <span className="rounded-[var(--radius-sm)] bg-[var(--bg-muted)] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px]">
                            Contains {item.allergens.join(', ')}
                          </span>
                        ) : null}
                        {item.notes ? <span className="italic">{item.notes}</span> : null}
                      </div>
                    </div>

                    {/* Operational Price & Controls Rail */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                      <strong
                        className={cn(
                          'font-[family-name:var(--font-mono)] text-base font-semibold text-[var(--text-primary)] tabular-nums sm:min-w-[84px] sm:text-right',
                          !item.isAvailable && 'line-through opacity-60'
                        )}
                      >
                        {formatInrFromPaise(item.pricePaise)}
                      </strong>

                      <div className="flex items-center gap-2">
                        <Switch
                          checked={item.isAvailable}
                          aria-label={`Mark ${item.name} as ${item.isAvailable ? 'unavailable' : 'available'}`}
                          onCheckedChange={() => toggleItemAvailability(item.id)}
                        />
                        <span className="min-w-[70px] font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-secondary)]">
                          {item.isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-pressed={item.isFeatured}
                          aria-label={
                            item.isFeatured
                              ? `Remove ${item.name} from featured dishes`
                              : `Mark ${item.name} as featured`
                          }
                          onClick={() => toggleItemFeatured(item.id)}
                          className={cn(
                            'inline-flex h-8 cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] border px-2 text-xs font-medium transition-colors',
                            item.isFeatured
                              ? 'border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent-primary)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          )}
                        >
                          <Star
                            aria-hidden="true"
                            className={cn('size-3.5', item.isFeatured && 'fill-current')}
                          />
                          <span className="hidden xl:inline">
                            {item.isFeatured ? 'Featured' : 'Feature'}
                          </span>
                        </button>

                        <Button
                          variant="outline"
                          size="icon-sm"
                          aria-label={`Inspect ${item.name}`}
                          onClick={() => openEditSheet(item)}
                        >
                          <Pencil aria-hidden="true" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => setDeletingItem(item)}
                          className="text-[var(--text-muted)] hover:text-[var(--status-destructive-fg)]"
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Item Form Sheet */}
      <MenuItemFormSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        editingItem={editingItem}
        defaultCategorySlug={categorySlug}
        onSaved={() => setDismissedRevision(null)}
      />

      {/* Delete Item Confirmation Dialog */}
      <Dialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => {
          if (!open) setDeletingItem(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete menu item?</DialogTitle>
            <DialogDescription>
              {deletingItem
                ? `Remove "${deletingItem.name}" from this demonstration catalog? You can restore the default catalog later with Reset to Original Catalog.`
                : 'Remove this dish from the demonstration catalog?'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingItem(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete Item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Catalog Confirmation Dialog */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset demonstration catalog?</DialogTitle>
            <DialogDescription>
              Restore all original Saffron &amp; Salt categories, prices, and 28 dishes?
              Any additions, edits, or deletions from this browser session will be
              cleared.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetDialogOpen(false)}>
              Keep Edits
            </Button>
            <Button variant="destructive" onClick={handleConfirmReset}>
              Confirm Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
