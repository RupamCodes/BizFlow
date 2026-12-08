'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  FolderPlus,
  Pencil,
  Plus,
  QrCode,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { DashboardPageHeader } from '@/components/dashboard/dashboard-shell';
import { useMenuDemoState } from '@/components/dashboard/menu-demo-state-provider';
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
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/cn';
import type { MenuCategory } from '@/modules/menu/types';

interface CategoryFormDraft {
  name: string;
  description: string;
  displayOrderInput: string;
  isVisible: boolean;
}

function buildCategoryDraft(
  category: MenuCategory | null,
  nextOrder: number
): CategoryFormDraft {
  if (category) {
    return {
      name: category.name,
      description: category.description,
      displayOrderInput: String(category.displayOrder),
      isVisible: category.isVisible,
    };
  }
  return {
    name: '',
    description: '',
    displayOrderInput: String(nextOrder),
    isVisible: true,
  };
}

function areCategoryDraftsEqual(a: CategoryFormDraft, b: CategoryFormDraft): boolean {
  return (
    a.name === b.name &&
    a.description === b.description &&
    a.displayOrderInput === b.displayOrderInput &&
    a.isVisible === b.isVisible
  );
}

export function CategoryManagerWorkspace() {
  const reduced = useReducedMotion();
  const {
    businessSlug,
    menu,
    menuSummary,
    isModified,
    revision,
    lastActionMessage,
    createCategory,
    updateCategory,
    toggleCategoryVisibility,
    reorderCategory,
    deleteCategory,
    resetCatalog,
  } = useMenuDemoState();

  const orderedCategories = React.useMemo(
    () =>
      [...menu.categories].sort(
        (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
      ),
    [menu.categories]
  );

  const countsByCategoryId = React.useMemo(
    () =>
      new Map(
        menuSummary.categoryBreakdown.map((stat) => [
          stat.id,
          { total: stat.totalCount, available: stat.availableCount },
        ])
      ),
    [menuSummary.categoryBreakdown]
  );

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<MenuCategory | null>(null);
  const [draft, setDraft] = React.useState<CategoryFormDraft>(() =>
    buildCategoryDraft(null, orderedCategories.length + 1)
  );
  const [initialDraft, setInitialDraft] = React.useState<CategoryFormDraft>(draft);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [confirmingDiscard, setConfirmingDiscard] = React.useState(false);

  const [deletingCategory, setDeletingCategory] = React.useState<MenuCategory | null>(
    null
  );
  const [blockedDeleteError, setBlockedDeleteError] = React.useState<string | null>(null);
  const [dismissedRevision, setDismissedRevision] = React.useState<number | null>(null);

  const statusFeedback = dismissedRevision === revision ? null : lastActionMessage;

  const isDirty = React.useMemo(
    () => !areCategoryDraftsEqual(draft, initialDraft),
    [draft, initialDraft]
  );

  const openCreateDialog = () => {
    const nextOrder =
      orderedCategories.reduce((max, c) => Math.max(max, c.displayOrder), 0) + 1;
    const next = buildCategoryDraft(null, Math.min(999, nextOrder));
    setEditingCategory(null);
    setDraft(next);
    setInitialDraft(next);
    setFieldErrors({});
    setFormError(null);
    setConfirmingDiscard(false);
    setFormOpen(true);
  };

  const openEditDialog = (category: MenuCategory) => {
    const next = buildCategoryDraft(category, category.displayOrder);
    setEditingCategory(category);
    setDraft(next);
    setInitialDraft(next);
    setFieldErrors({});
    setFormError(null);
    setConfirmingDiscard(false);
    setFormOpen(true);
  };

  const handleRequestFormOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isDirty) {
      setConfirmingDiscard(true);
      return;
    }
    setConfirmingDiscard(false);
    setFormOpen(nextOpen);
  };

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmitCategory = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setConfirmingDiscard(false);

    const payload = {
      businessSlug,
      name: draft.name,
      description: draft.description,
      displayOrderInput: draft.displayOrderInput,
      isVisible: draft.isVisible,
    };

    const result = editingCategory
      ? updateCategory(editingCategory.id, payload)
      : createCategory(payload);

    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      setFormError(result.formError);
      return;
    }

    setDismissedRevision(null);
    setFormOpen(false);
  };

  const handleOpenDeleteDialog = (category: MenuCategory) => {
    setBlockedDeleteError(null);
    setDeletingCategory(category);
  };

  const handleAttemptDelete = () => {
    if (!deletingCategory) return;
    const result = deleteCategory(deletingCategory.id);
    if (!result.ok) {
      setBlockedDeleteError(result.error);
      return;
    }
    setDismissedRevision(null);
    setDeletingCategory(null);
  };

  const deletingCategoryStats = deletingCategory
    ? (countsByCategoryId.get(deletingCategory.id) ?? { total: 0, available: 0 })
    : { total: 0, available: 0 };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        as="h1"
        eyebrow="Section Architecture · Order & Visibility"
        title="Menu Categories"
        description={`Organize the ${orderedCategories.length} culinary service lanes of Saffron & Salt’s catalog.`}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/menu">
                <ArrowLeft aria-hidden="true" />
                <span>Back to Menu Manager</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/menu/qr">
                <QrCode aria-hidden="true" />
                <span>Menu QR Code</span>
              </Link>
            </Button>
            <Button variant="primary" size="sm" onClick={openCreateDialog}>
              <Plus aria-hidden="true" />
              <span>Add Category</span>
            </Button>
          </>
        }
      />

      <Alert variant="info" title="Category Ordering & Deletion Safeguards">
        Reorder menu sections cleanly, toggle section visibility for digital display, or
        add new seasonal lanes. Non-empty categories are protected against deletion until
        all assigned dishes are reassigned or removed.
      </Alert>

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
              {statusFeedback ?? 'Category edits active in this session.'}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {isModified ? (
              <Button variant="outline" size="sm" onClick={resetCatalog}>
                <RotateCcw aria-hidden="true" />
                <span>Reset Catalog</span>
              </Button>
            ) : null}
            {statusFeedback ? (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Dismiss status message"
                onClick={() => setDismissedRevision(revision)}
              >
                <X aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {orderedCategories.length === 0 ? (
        <EmptyState
          icon={<FolderPlus aria-hidden="true" className="size-5" />}
          title="No categories configured"
          description="Create at least one menu category before adding dishes."
          action={
            <Button variant="primary" size="sm" onClick={openCreateDialog}>
              <Plus aria-hidden="true" />
              <span>Add First Category</span>
            </Button>
          }
        />
      ) : (
        <div
          role="list"
          aria-label="Menu categories"
          className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
          {orderedCategories.map((category, index) => {
            const counts = countsByCategoryId.get(category.id) ?? {
              total: 0,
              available: 0,
            };
            const ratioPercent =
              counts.total > 0 ? Math.round((counts.available / counts.total) * 100) : 0;
            const isFirst = index === 0;
            const isLast = index === orderedCategories.length - 1;

            return (
              <motion.article
                key={category.id}
                role="listitem"
                layout={!reduced}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  'flex flex-col justify-between overflow-hidden rounded-[var(--radius-lg)] border bg-[var(--bg-surface)] shadow-[var(--shadow-xs)]',
                  category.isVisible
                    ? 'border-[var(--border-subtle)]'
                    : 'border-dashed border-[var(--border-strong)] opacity-85'
                )}
              >
                {/* Architectural Visibility Header Strip */}
                <div
                  className={cn(
                    'h-1.5 w-full',
                    category.isVisible
                      ? 'bg-[var(--accent-primary)]'
                      : 'bg-[var(--border-strong)]'
                  )}
                />

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-[family-name:var(--font-display)] text-4xl leading-none font-bold tracking-tight text-[var(--accent-secondary)] tabular-nums">
                        {String(category.displayOrder).padStart(2, '0')}
                      </span>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="icon-sm"
                          disabled={isFirst}
                          aria-label={`Move ${category.name} up`}
                          onClick={() => reorderCategory(category.id, 'up')}
                        >
                          <ArrowUp aria-hidden="true" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          disabled={isLast}
                          aria-label={`Move ${category.name} down`}
                          onClick={() => reorderCategory(category.id, 'down')}
                        >
                          <ArrowDown aria-hidden="true" />
                        </Button>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <h2 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[var(--text-primary)]">
                        {category.name}
                      </h2>
                      <StatusBadge variant={category.isVisible ? 'success' : 'neutral'}>
                        {category.isVisible ? 'Visible' : 'Hidden'}
                      </StatusBadge>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {category.description}
                    </p>

                    {/* Proportional Readiness Bar */}
                    <div className="mt-5 space-y-1.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                      <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-[11px] tabular-nums">
                        <span className="font-medium text-[var(--text-primary)]">
                          {counts.total} {counts.total === 1 ? 'dish' : 'dishes'}
                        </span>
                        <span className="text-[var(--text-muted)]">
                          {counts.available} available
                        </span>
                      </div>
                      <div
                        aria-hidden="true"
                        className="h-1.5 w-full overflow-hidden rounded-[var(--radius-sm)] bg-[var(--bg-muted)]"
                      >
                        <div
                          className="h-full bg-[var(--accent-primary)] transition-[width] duration-300"
                          style={{ width: `${ratioPercent}%` }}
                        />
                      </div>
                      <p className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                        slug: {category.slug}
                      </p>
                    </div>
                  </div>

                  {/* Lane Action Dock */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
                      <Switch
                        checked={category.isVisible}
                        aria-label={`Toggle visibility for ${category.name}`}
                        onCheckedChange={() => toggleCategoryVisibility(category.id)}
                      />
                      <span>{category.isVisible ? 'Shown' : 'Hidden'}</span>
                    </label>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/dashboard/menu?category=${category.slug}`}>
                          <span>Dishes ({counts.total})</span>
                          <ArrowUpRight aria-hidden="true" />
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Edit ${category.name}`}
                        onClick={() => openEditDialog(category)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Delete ${category.name}`}
                        onClick={() => handleOpenDeleteDialog(category)}
                        className="text-[var(--status-destructive-fg)] hover:border-[var(--status-destructive-fg)]/40"
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Category Dialog */}
      <Dialog open={formOpen} onOpenChange={handleRequestFormOpenChange}>
        <DialogContent className="max-w-lg">
          <form onSubmit={handleSubmitCategory} noValidate className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? `Edit "${editingCategory.name}"` : 'Add Menu Category'}
              </DialogTitle>
              <DialogDescription>
                {editingCategory
                  ? 'Update section label, description, display position, or visibility.'
                  : 'Create a new menu section ready for assigning dishes.'}
              </DialogDescription>
            </DialogHeader>

            {formError ? (
              <Alert variant="destructive" title="Could not save category">
                <p>{formError}</p>
              </Alert>
            ) : null}

            <Field
              id="category-name"
              label="Category Name"
              required
              error={fieldErrors.name}
            >
              <Input
                id="category-name"
                value={draft.name}
                maxLength={60}
                hasError={Boolean(fieldErrors.name)}
                placeholder="e.g., Monsoon Tiffins"
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, name: e.target.value }));
                  clearFieldError('name');
                }}
              />
            </Field>

            <Field
              id="category-description"
              label="Section Description"
              required
              error={fieldErrors.description}
              description="Concise editorial guidance for guests and staff (10–240 characters)."
            >
              <Textarea
                id="category-description"
                rows={3}
                maxLength={240}
                value={draft.description}
                hasError={Boolean(fieldErrors.description)}
                placeholder="Warm seasonal afternoon plates pairing heritage chutneys with estate coffee."
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, description: e.target.value }));
                  clearFieldError('description');
                }}
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                id="category-display-order"
                label="Display Order"
                required
                error={fieldErrors.displayOrderInput}
              >
                <Input
                  id="category-display-order"
                  type="number"
                  min={1}
                  max={999}
                  value={draft.displayOrderInput}
                  hasError={Boolean(fieldErrors.displayOrderInput)}
                  onChange={(e) => {
                    setDraft((prev) => ({ ...prev, displayOrderInput: e.target.value }));
                    clearFieldError('displayOrderInput');
                  }}
                />
              </Field>

              <div className="flex flex-col justify-end pb-1">
                <div className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-muted)]/40 px-3 py-2">
                  <Label htmlFor="category-visible" className="cursor-pointer">
                    Visible on Menu
                  </Label>
                  <Switch
                    id="category-visible"
                    checked={draft.isVisible}
                    onCheckedChange={(checked) =>
                      setDraft((prev) => ({ ...prev, isVisible: checked }))
                    }
                  />
                </div>
              </div>
            </div>

            {confirmingDiscard ? (
              <div
                role="alert"
                className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--status-warning-fg)]/35 bg-[var(--bg-muted)] p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-[var(--status-warning-fg)]"
                  />
                  <span>Discard unsaved category edits?</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmingDiscard(false)}
                  >
                    Keep Editing
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      setConfirmingDiscard(false);
                      setFormOpen(false);
                    }}
                  >
                    Discard
                  </Button>
                </div>
              </div>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleRequestFormOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                {editingCategory ? 'Save Category' : 'Create Category'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Category Deletion & Non-Empty Safeguard Dialog */}
      <Dialog
        open={Boolean(deletingCategory)}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingCategory(null);
            setBlockedDeleteError(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {deletingCategoryStats.total > 0
                ? `Cannot delete "${deletingCategory?.name}" while dishes remain assigned`
                : `Delete empty category "${deletingCategory?.name}"?`}
            </DialogTitle>
            <DialogDescription>
              {deletingCategoryStats.total > 0
                ? `${deletingCategoryStats.total} menu ${deletingCategoryStats.total === 1 ? 'item is' : 'items are'} currently assigned to "${deletingCategory?.name}". Reassign or remove those items inside Menu Manager before deleting this category.`
                : 'This category currently has zero assigned dishes and can be safely removed from the demonstration catalog.'}
            </DialogDescription>
          </DialogHeader>

          {blockedDeleteError ? (
            <Alert variant="destructive" title="Deletion blocked">
              <p>{blockedDeleteError}</p>
            </Alert>
          ) : null}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDeletingCategory(null);
                setBlockedDeleteError(null);
              }}
            >
              {deletingCategoryStats.total > 0 ? 'Close' : 'Cancel'}
            </Button>

            {deletingCategoryStats.total > 0 && deletingCategory ? (
              <Button asChild variant="primary">
                <Link href={`/dashboard/menu?category=${deletingCategory.slug}`}>
                  Reassign Items in Menu Manager
                </Link>
              </Button>
            ) : (
              <Button variant="destructive" onClick={handleAttemptDelete}>
                Delete Empty Category
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
