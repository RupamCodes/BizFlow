'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ExternalLink,
  FolderKanban,
  MoreHorizontal,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatInrFromPaise } from '@/lib/currency';
import { cn } from '@/lib/cn';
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
    <div className="menu-workbench space-y-7">
      <Alert variant="info" title="Temporary Demonstration Workspace">
        Edits made in Menu Manager update your active workspace session in memory
        (including sidebar counts and Overview metrics) and clear automatically on full
        reload. The public digital menu at{' '}
        <code className="font-[family-name:var(--font-mono)] text-[11px]">
          /s/{businessSlug}/menu
        </code>{' '}
        reads the canonical catalog snapshot until backend persistence ships in Phase 05.
      </Alert>

      <DashboardPageHeader
        as="h1"
        title="Menu Manager"
        description="Manage Saffron & Salt dishes, INR pricing, daily availability, and homepage highlights."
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

      {/* Compact Operational Metrics Strip */}
      <section aria-label="Catalog operational summary">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <p className="text-[11px] font-medium tracking-wide text-[var(--text-muted)] uppercase">
              Total Dishes
            </p>
            <p className="mt-1 font-[family-name:var(--font-mono)] text-xl font-semibold text-[var(--text-primary)] tabular-nums">
              {menuSummary.totalItems}
            </p>
          </div>
          <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <p className="text-[11px] font-medium tracking-wide text-[var(--text-muted)] uppercase">
              Available Today
            </p>
            <p className="mt-1 font-[family-name:var(--font-mono)] text-xl font-semibold text-[var(--status-success-fg)] tabular-nums">
              {menuSummary.availableItems}
            </p>
          </div>
          <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <p className="text-[11px] font-medium tracking-wide text-[var(--text-muted)] uppercase">
              Unavailable
            </p>
            <p className="mt-1 font-[family-name:var(--font-mono)] text-xl font-semibold text-[var(--text-primary)] tabular-nums">
              {menuSummary.unavailableItems}
            </p>
          </div>
          <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
            <p className="text-[11px] font-medium tracking-wide text-[var(--text-muted)] uppercase">
              Featured
            </p>
            <p className="mt-1 font-[family-name:var(--font-mono)] text-xl font-semibold text-[var(--text-primary)] tabular-nums">
              {menuSummary.featuredItemsCount}
            </p>
          </div>
          <div className="col-span-2 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:col-span-1">
            <p className="text-[11px] font-medium tracking-wide text-[var(--text-muted)] uppercase">
              Categories
            </p>
            <p className="mt-1 font-[family-name:var(--font-mono)] text-xl font-semibold text-[var(--text-primary)] tabular-nums">
              {menuSummary.visibleCategoriesCount}/{menuSummary.totalCategoriesCount}
            </p>
          </div>
        </div>
      </section>

      {/* Session Reset / Feedback Strip */}
      {isModified || statusFeedback ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
            {isModified ? (
              <StatusBadge variant="info">Modified in session</StatusBadge>
            ) : null}
            <span className="text-[var(--text-primary)]">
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

      {/* Search, Filter & Sort Toolbar */}
      <Surface padding="md" className="menu-filter-deck space-y-4">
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
              placeholder="Search dishes, ingredients, notes, allergens..."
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

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:col-span-4">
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
              onValueChange={(value) => setFeaturedFilter(value as MenuFeaturedFilter)}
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
            <span className="mr-1 text-xs font-medium text-[var(--text-muted)]">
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
                    'inline-flex h-7 cursor-pointer items-center rounded-[var(--radius-pill)] border px-2.5 text-xs font-medium transition-colors',
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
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
                className="cursor-pointer font-medium text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)]"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        </div>
      </Surface>

      {/* Catalog Listing */}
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
        <>
          {/* Desktop Structured Operational Table (xl+ to avoid narrow-laptop clipping) */}
          <div className="hidden xl:block">
            <Table aria-label="Saffron and Salt menu catalog items">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Dish</TableHead>
                  <TableHead scope="col">Category</TableHead>
                  <TableHead scope="col" className="text-right">
                    Price
                  </TableHead>
                  <TableHead scope="col">Available</TableHead>
                  <TableHead scope="col">Featured</TableHead>
                  <TableHead scope="col" className="text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.map((item) => {
                  const category = categoryById.get(item.categoryId);
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-start gap-3">
                          {item.image ? (
                            <div className="relative mt-0.5 size-10 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-muted)]">
                              <Image
                                src={item.image.src}
                                alt={item.image.alt}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div
                              aria-hidden="true"
                              className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-muted)] font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--text-muted)]"
                            >
                              {item.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}

                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={cn(
                                  'font-medium text-[var(--text-primary)]',
                                  !item.isAvailable && 'text-[var(--text-muted)]'
                                )}
                              >
                                {item.name}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1">
                              {item.dietaryTags.map((tag) => (
                                <span
                                  key={tag}
                                  className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                                >
                                  {DIETARY_TAG_META[tag].shortLabel}
                                </span>
                              ))}
                              {item.allergens && item.allergens.length > 0 ? (
                                <span className="text-[11px] text-[var(--text-muted)]">
                                  · Contains {item.allergens.join(', ')}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="space-y-1">
                          <span className="text-xs font-medium text-[var(--text-secondary)]">
                            {category?.name ?? 'Uncategorized'}
                          </span>
                          {category && !category.isVisible ? (
                            <div>
                              <StatusBadge variant="neutral">Category Hidden</StatusBadge>
                            </div>
                          ) : null}
                        </div>
                      </TableCell>

                      <TableCell numeric>{formatInrFromPaise(item.pricePaise)}</TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={item.isAvailable}
                            aria-label={`Mark ${item.name} as ${item.isAvailable ? 'unavailable' : 'available'}`}
                            onCheckedChange={() => toggleItemAvailability(item.id)}
                          />
                          <StatusBadge variant={item.isAvailable ? 'success' : 'warning'}>
                            {item.isAvailable ? 'Available' : 'Unavailable'}
                          </StatusBadge>
                        </div>
                      </TableCell>

                      <TableCell>
                        <button
                          type="button"
                          aria-pressed={item.isFeatured}
                          aria-label={
                            item.isFeatured
                              ? `Remove ${item.name} from featured dishes`
                              : `Mark ${item.name} as featured`
                          }
                          title={
                            item.isFeatured && !item.isAvailable
                              ? 'Featured flag retained; paused on public highlights while unavailable.'
                              : undefined
                          }
                          onClick={() => toggleItemFeatured(item.id)}
                          className={cn(
                            'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[var(--radius-pill)] border px-2.5 text-xs font-medium transition-colors',
                            item.isFeatured
                              ? item.isAvailable
                                ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-subtle)] text-[var(--accent-primary)]'
                                : 'border-[var(--border-strong)] bg-[var(--bg-muted)] text-[var(--text-secondary)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                          )}
                        >
                          <Star
                            aria-hidden="true"
                            className={cn(
                              'size-3.5',
                              item.isFeatured && item.isAvailable && 'fill-current'
                            )}
                          />
                          <span>
                            {item.isFeatured
                              ? item.isAvailable
                                ? 'Featured'
                                : 'Paused'
                              : 'Standard'}
                          </span>
                        </button>
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            aria-label={`Edit ${item.name}`}
                            onClick={() => openEditSheet(item)}
                          >
                            <Pencil aria-hidden="true" />
                            <span>Edit</span>
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`More actions for ${item.name}`}
                              >
                                <MoreHorizontal aria-hidden="true" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>{item.name}</DropdownMenuLabel>
                              <DropdownMenuItem onSelect={() => openEditSheet(item)}>
                                <Pencil aria-hidden="true" className="mr-2 size-3.5" />
                                Edit details &amp; price
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={() => toggleItemAvailability(item.id)}
                              >
                                {item.isAvailable
                                  ? 'Mark unavailable (86)'
                                  : 'Mark available'}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={() => toggleItemFeatured(item.id)}
                              >
                                {item.isFeatured
                                  ? 'Remove featured mark'
                                  : 'Mark as featured'}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                destructive
                                onSelect={() => setDeletingItem(item)}
                              >
                                <Trash2 aria-hidden="true" className="mr-2 size-3.5" />
                                Delete dish
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile, Tablet & Compact Laptop Card Grid */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">
            {filteredItems.map((item) => {
              const category = categoryById.get(item.categoryId);
              return (
                <Surface
                  key={item.id}
                  padding="md"
                  className="flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      {item.image ? (
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-muted)]">
                          <Image
                            src={item.image.src}
                            alt={item.image.alt}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-medium text-[var(--text-primary)]">
                          {item.name}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {category?.name ?? 'Uncategorized'}
                          {category && !category.isVisible ? ' (Hidden)' : ''}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-[family-name:var(--font-mono)] text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                      {formatInrFromPaise(item.pricePaise)}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.dietaryTags.map((tag) => (
                      <StatusBadge key={tag} variant="neutral">
                        {DIETARY_TAG_META[tag].shortLabel}
                      </StatusBadge>
                    ))}
                    <StatusBadge variant={item.isAvailable ? 'success' : 'warning'}>
                      {item.isAvailable ? 'Available' : 'Unavailable'}
                    </StatusBadge>
                    {item.isFeatured ? (
                      <StatusBadge variant="info">
                        {item.isAvailable ? 'Featured' : 'Featured (Paused)'}
                      </StatusBadge>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <label className="flex min-h-[var(--control-touch)] cursor-pointer items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                      <Switch
                        checked={item.isAvailable}
                        aria-label={`Toggle availability for ${item.name}`}
                        onCheckedChange={() => toggleItemAvailability(item.id)}
                      />
                      <span>{item.isAvailable ? 'Available' : 'Unavailable'}</span>
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="min-h-[var(--control-touch)]"
                        onClick={() => toggleItemFeatured(item.id)}
                      >
                        <Star
                          aria-hidden="true"
                          className={cn(item.isFeatured && 'fill-current')}
                        />
                        <span>{item.isFeatured ? 'Unfeature' : 'Feature'}</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="min-h-[var(--control-touch)]"
                        onClick={() => openEditSheet(item)}
                      >
                        <Pencil aria-hidden="true" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="min-h-[var(--control-touch)] min-w-[var(--control-touch)] text-[var(--status-destructive-fg)] hover:bg-[var(--bg-hover)]"
                        aria-label={`Delete ${item.name}`}
                        onClick={() => setDeletingItem(item)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </Surface>
              );
            })}
          </div>
        </>
      )}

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
