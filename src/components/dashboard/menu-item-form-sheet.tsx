'use client';

import * as React from 'react';
import Image from 'next/image';
import { AlertCircle } from 'lucide-react';
import { useMenuDemoState } from '@/components/dashboard/menu-demo-state-provider';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { findAllowedMenuImageBySrc, listAllowedMenuImages } from '@/modules/menu/assets';
import { resolveDietaryToggle } from '@/modules/menu/filters';
import type { MenuItemMutationInput } from '@/modules/menu/management-types';
import {
  DIETARY_TAG_META,
  DIETARY_TAG_ORDER,
  type DietaryTag,
  type MenuItem,
} from '@/modules/menu/types';
import { formatPaiseToRupeesInput } from '@/modules/menu/validation';

const NONE_IMAGE_VALUE = '__none__';

interface MenuItemFormDraft {
  name: string;
  description: string;
  categoryId: string;
  priceRupeesInput: string;
  dietaryTags: readonly DietaryTag[];
  allergensInput: string;
  displayOrderInput: string;
  imageSrc: string;
  notes: string;
  isAvailable: boolean;
  isFeatured: boolean;
}

function buildInitialDraft(
  item: MenuItem | null,
  defaultCategoryId: string,
  nextOrder: number
): MenuItemFormDraft {
  if (item) {
    return {
      name: item.name,
      description: item.description,
      categoryId: item.categoryId,
      priceRupeesInput: formatPaiseToRupeesInput(item.pricePaise),
      dietaryTags: [...item.dietaryTags],
      allergensInput: (item.allergens ?? []).join(', '),
      displayOrderInput: String(item.displayOrder),
      imageSrc: item.image?.src ?? NONE_IMAGE_VALUE,
      notes: item.notes ?? '',
      isAvailable: item.isAvailable,
      isFeatured: item.isFeatured,
    };
  }

  return {
    name: '',
    description: '',
    categoryId: defaultCategoryId,
    priceRupeesInput: '',
    dietaryTags: ['veg'],
    allergensInput: '',
    displayOrderInput: String(nextOrder),
    imageSrc: NONE_IMAGE_VALUE,
    notes: '',
    isAvailable: true,
    isFeatured: false,
  };
}

function areDraftsEqual(a: MenuItemFormDraft, b: MenuItemFormDraft): boolean {
  return (
    a.name === b.name &&
    a.description === b.description &&
    a.categoryId === b.categoryId &&
    a.priceRupeesInput === b.priceRupeesInput &&
    a.allergensInput === b.allergensInput &&
    a.displayOrderInput === b.displayOrderInput &&
    a.imageSrc === b.imageSrc &&
    a.notes === b.notes &&
    a.isAvailable === b.isAvailable &&
    a.isFeatured === b.isFeatured &&
    a.dietaryTags.join(',') === b.dietaryTags.join(',')
  );
}

export interface MenuItemFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingItem: MenuItem | null;
  defaultCategorySlug?: string;
  onSaved: (message: string) => void;
}

export function MenuItemFormSheet({
  open,
  onOpenChange,
  editingItem,
  defaultCategorySlug,
  onSaved,
}: MenuItemFormSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {open ? (
        <MenuItemFormSheetBody
          key={editingItem?.id ?? `create-${defaultCategorySlug ?? 'all'}`}
          onOpenChange={onOpenChange}
          editingItem={editingItem}
          defaultCategorySlug={defaultCategorySlug}
          onSaved={onSaved}
        />
      ) : null}
    </Sheet>
  );
}

function MenuItemFormSheetBody({
  onOpenChange,
  editingItem,
  defaultCategorySlug,
  onSaved,
}: Omit<MenuItemFormSheetProps, 'open'>) {
  const { businessSlug, menu, createItem, updateItem } = useMenuDemoState();
  const allowedImages = React.useMemo(
    () => listAllowedMenuImages(businessSlug),
    [businessSlug]
  );

  const orderedCategories = React.useMemo(
    () =>
      [...menu.categories].sort(
        (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
      ),
    [menu.categories]
  );

  const fallbackCategoryId = React.useMemo(() => {
    if (defaultCategorySlug && defaultCategorySlug !== 'all') {
      const match = orderedCategories.find((c) => c.slug === defaultCategorySlug);
      if (match) return match.id;
    }
    return orderedCategories[0]?.id ?? '';
  }, [defaultCategorySlug, orderedCategories]);

  const suggestedDisplayOrder = React.useMemo(() => {
    const maxOrder = menu.items.reduce(
      (max, entry) => Math.max(max, entry.displayOrder),
      0
    );
    return Math.min(999, maxOrder + 1);
  }, [menu.items]);

  const initialSnapshot = React.useMemo(
    () => buildInitialDraft(editingItem, fallbackCategoryId, suggestedDisplayOrder),
    [editingItem, fallbackCategoryId, suggestedDisplayOrder]
  );

  const [draft, setDraft] = React.useState<MenuItemFormDraft>(initialSnapshot);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [dietaryNotice, setDietaryNotice] = React.useState<string | null>(null);
  const [confirmingDiscard, setConfirmingDiscard] = React.useState(false);

  const isDirty = React.useMemo(
    () => !areDraftsEqual(draft, initialSnapshot),
    [draft, initialSnapshot]
  );

  const selectedImageAsset = React.useMemo(() => {
    if (!draft.imageSrc || draft.imageSrc === NONE_IMAGE_VALUE) return undefined;
    return findAllowedMenuImageBySrc(businessSlug, draft.imageSrc);
  }, [businessSlug, draft.imageSrc]);

  const clearFieldError = React.useCallback((key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const handleRequestOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isDirty) {
      setConfirmingDiscard(true);
      return;
    }
    setConfirmingDiscard(false);
    onOpenChange(nextOpen);
  };

  const handleToggleDietaryTag = (tag: DietaryTag) => {
    const toggled = resolveDietaryToggle(draft.dietaryTags, tag);
    setDietaryNotice(toggled.notice ?? null);
    setDraft((prev) => ({ ...prev, dietaryTags: toggled.tags }));
    clearFieldError('dietaryTags');
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setConfirmingDiscard(false);

    const payload: MenuItemMutationInput = {
      businessSlug,
      name: draft.name,
      description: draft.description,
      categoryId: draft.categoryId,
      priceRupeesInput: draft.priceRupeesInput,
      dietaryTags: draft.dietaryTags,
      allergensInput: draft.allergensInput,
      displayOrderInput: draft.displayOrderInput,
      imageSrc: draft.imageSrc === NONE_IMAGE_VALUE ? '' : draft.imageSrc,
      notes: draft.notes,
      isAvailable: draft.isAvailable,
      isFeatured: draft.isFeatured,
    };

    const result = editingItem
      ? updateItem(editingItem.id, payload)
      : createItem(payload);

    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      setFormError(result.formError);
      return;
    }

    onSaved(result.message);
    onOpenChange(false);
  };

  const modeTitle = editingItem ? `Edit "${editingItem.name}"` : 'Add Menu Item';
  const modeDescription = editingItem
    ? 'Changes apply immediately to this in-memory demonstration workspace.'
    : 'Create a new dish entry for the Saffron & Salt demonstration catalog.';

  return (
    <SheetContent
      side="right"
      onPointerDownOutside={(e) => {
        if (isDirty) {
          e.preventDefault();
          setConfirmingDiscard(true);
        }
      }}
      onEscapeKeyDown={(e) => {
        if (isDirty) {
          e.preventDefault();
          setConfirmingDiscard(true);
        }
      }}
      className="w-full overflow-hidden p-0 sm:max-w-3xl"
    >
      <form onSubmit={handleSubmit} noValidate className="flex h-full flex-col">
        <SheetHeader className="border-b border-[var(--border-subtle)] bg-[var(--bg-rail)] px-6 py-5">
          <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
            {editingItem ? 'Dish Inspector & Editor' : 'New Catalog Entry'}
          </p>
          <SheetTitle className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
            {modeTitle}
          </SheetTitle>
          <SheetDescription>{modeDescription}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {formError ? (
            <div className="mb-5">
              <Alert variant="destructive" title="Could not save menu item">
                <p>{formError}</p>
              </Alert>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Left Column: Core Dish Identity & INR Price */}
            <section className="space-y-4">
              <h3 className="border-b border-[var(--border-subtle)] pb-2 font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                01 · Identity &amp; Pricing
              </h3>

              <Field
                id="menu-item-name"
                label="Dish Name"
                required
                error={fieldErrors.name}
                description="Appears on both the operational catalog and digital guest menu."
              >
                <Input
                  id="menu-item-name"
                  value={draft.name}
                  hasError={Boolean(fieldErrors.name)}
                  maxLength={90}
                  placeholder="e.g., Guntur Chilli Roast Paneer"
                  onChange={(e) => {
                    setDraft((prev) => ({ ...prev, name: e.target.value }));
                    clearFieldError('name');
                  }}
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  id="menu-item-category"
                  label="Category"
                  required
                  error={fieldErrors.categoryId}
                >
                  <Select
                    value={draft.categoryId}
                    onValueChange={(value) => {
                      setDraft((prev) => ({ ...prev, categoryId: value }));
                      clearFieldError('categoryId');
                    }}
                  >
                    <SelectTrigger
                      id="menu-item-category"
                      hasError={Boolean(fieldErrors.categoryId)}
                      aria-label="Category"
                    >
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {orderedCategories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                          {!cat.isVisible ? ' (Hidden)' : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field
                  id="menu-item-price"
                  label="Price (INR ₹)"
                  required
                  error={fieldErrors.priceRupeesInput}
                  description="Up to ₹25,000, max 2 decimals."
                >
                  <Input
                    id="menu-item-price"
                    inputMode="decimal"
                    value={draft.priceRupeesInput}
                    hasError={Boolean(fieldErrors.priceRupeesInput)}
                    placeholder="380"
                    className="font-[family-name:var(--font-mono)] tabular-nums"
                    onChange={(e) => {
                      setDraft((prev) => ({ ...prev, priceRupeesInput: e.target.value }));
                      clearFieldError('priceRupeesInput');
                    }}
                  />
                </Field>
              </div>

              <Field
                id="menu-item-description"
                label="Culinary Description"
                required
                error={fieldErrors.description}
                description="Flavor profile & preparation notes (10–360 characters)."
              >
                <Textarea
                  id="menu-item-description"
                  rows={4}
                  maxLength={360}
                  value={draft.description}
                  hasError={Boolean(fieldErrors.description)}
                  placeholder="Charcoal-roasted cottage cheese glazed in roasted Byadgi chilli butter and curry leaf oil."
                  onChange={(e) => {
                    setDraft((prev) => ({ ...prev, description: e.target.value }));
                    clearFieldError('description');
                  }}
                />
              </Field>

              <Field
                id="menu-item-notes"
                label="Kitchen / Serving Note (optional)"
                error={fieldErrors.notes}
                description="e.g., Served until 11 PM · Fresh tamarind reduction."
              >
                <Input
                  id="menu-item-notes"
                  maxLength={180}
                  value={draft.notes}
                  hasError={Boolean(fieldErrors.notes)}
                  placeholder="e.g., Freshly fermented overnight batter"
                  onChange={(e) => {
                    setDraft((prev) => ({ ...prev, notes: e.target.value }));
                    clearFieldError('notes');
                  }}
                />
              </Field>
            </section>

            {/* Right Column: Dietary Tags, Media & Service State */}
            <section className="space-y-4 md:border-l md:border-[var(--border-subtle)] md:pl-6">
              <h3 className="border-b border-[var(--border-subtle)] pb-2 font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                02 · Dietary, Photo &amp; Service
              </h3>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label required>Dietary Profile</Label>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    Veg vs Non-Veg exclusive
                  </span>
                </div>
                <div
                  role="group"
                  aria-label="Dietary profile tags"
                  className="grid grid-cols-2 gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-muted)]/45 p-2.5"
                >
                  {DIETARY_TAG_ORDER.map((tag) => {
                    const meta = DIETARY_TAG_META[tag];
                    const checked = draft.dietaryTags.includes(tag);
                    const checkboxId = `menu-item-diet-${tag}`;
                    return (
                      <label
                        key={tag}
                        htmlFor={checkboxId}
                        className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-1.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
                      >
                        <Checkbox
                          id={checkboxId}
                          checked={checked}
                          onCheckedChange={() => handleToggleDietaryTag(tag)}
                        />
                        <span>{meta.label}</span>
                      </label>
                    );
                  })}
                </div>
                {dietaryNotice ? (
                  <p className="text-xs text-[var(--accent-primary)]">{dietaryNotice}</p>
                ) : null}
                {fieldErrors.dietaryTags ? (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[var(--status-destructive-fg)]"
                  >
                    {fieldErrors.dietaryTags}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field
                  id="menu-item-allergens"
                  label="Allergens"
                  error={fieldErrors.allergensInput}
                  description="Comma-separated"
                  className="sm:col-span-2"
                >
                  <Input
                    id="menu-item-allergens"
                    value={draft.allergensInput}
                    hasError={Boolean(fieldErrors.allergensInput)}
                    placeholder="Dairy, Tree Nuts"
                    onChange={(e) => {
                      setDraft((prev) => ({ ...prev, allergensInput: e.target.value }));
                      clearFieldError('allergensInput');
                    }}
                  />
                </Field>

                <Field
                  id="menu-item-order"
                  label="Order"
                  required
                  error={fieldErrors.displayOrderInput}
                  description="1–999"
                >
                  <Input
                    id="menu-item-order"
                    type="number"
                    min={1}
                    max={999}
                    value={draft.displayOrderInput}
                    hasError={Boolean(fieldErrors.displayOrderInput)}
                    className="font-[family-name:var(--font-mono)] tabular-nums"
                    onChange={(e) => {
                      setDraft((prev) => ({
                        ...prev,
                        displayOrderInput: e.target.value,
                      }));
                      clearFieldError('displayOrderInput');
                    }}
                  />
                </Field>
              </div>

              <Field
                id="menu-item-image"
                label="Dish Photograph (Verified Gallery)"
                error={fieldErrors.imageSrc}
                description="Restricted to locally verified licensed assets."
              >
                <Select
                  value={draft.imageSrc}
                  onValueChange={(value) => {
                    setDraft((prev) => ({ ...prev, imageSrc: value }));
                    clearFieldError('imageSrc');
                  }}
                >
                  <SelectTrigger id="menu-item-image" aria-label="Dish photograph">
                    <SelectValue placeholder="Choose image or leave text-only" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE_IMAGE_VALUE}>
                      No photograph linked (editorial print listing)
                    </SelectItem>
                    {allowedImages.map((asset) => (
                      <SelectItem key={asset.id} value={asset.image.src}>
                        {asset.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedImageAsset ? (
                  <div className="mt-2 flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-muted)]/40 p-2">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)]">
                      <Image
                        src={selectedImageAsset.src}
                        alt={selectedImageAsset.alt}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <p className="min-w-0 text-xs text-[var(--text-secondary)]">
                      {selectedImageAsset.alt}
                    </p>
                  </div>
                ) : null}
              </Field>

              <div className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-muted)]/40 p-3.5">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <Label htmlFor="menu-item-available">Available for Service</Label>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Toggle off when temporarily 86’d.
                    </p>
                  </div>
                  <Switch
                    id="menu-item-available"
                    checked={draft.isAvailable}
                    onCheckedChange={(checked) =>
                      setDraft((prev) => ({ ...prev, isAvailable: checked }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-3">
                  <div className="min-w-0">
                    <Label htmlFor="menu-item-featured">Featured Signature</Label>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Highlights plate on homepage showcase.
                    </p>
                  </div>
                  <Switch
                    id="menu-item-featured"
                    checked={draft.isFeatured}
                    onCheckedChange={(checked) =>
                      setDraft((prev) => ({ ...prev, isFeatured: checked }))
                    }
                  />
                </div>
              </div>
            </section>
          </div>
        </div>

        <SheetFooter className="mt-0 flex-col gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-4">
          {confirmingDiscard ? (
            <div
              role="alert"
              className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--status-warning-fg)]/35 bg-[var(--bg-muted)] p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2 text-[var(--text-primary)]">
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-[var(--status-warning-fg)]"
                />
                <span>
                  Discard unsaved changes to this dish? Any unsubmitted edits will be
                  lost.
                </span>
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
                    onOpenChange(false);
                  }}
                >
                  Discard Changes
                </Button>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleRequestOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingItem ? 'Save Changes' : 'Create Menu Item'}
            </Button>
          </div>
        </SheetFooter>
      </form>
    </SheetContent>
  );
}
