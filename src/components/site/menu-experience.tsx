'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, Link2, Search, UtensilsCrossed, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatInrFromPaise } from '@/lib/currency';
import { Alert } from '@/components/ui/alert';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import {
  filterMenuItems,
  groupMenuItemsByCategory,
  resolveDietaryToggle,
  sanitizeRawSearchInput,
} from '@/modules/menu/filters';
import {
  DIETARY_TAG_META,
  DIETARY_TAG_ORDER,
  type DietaryTag,
  type MenuItem,
  type RestaurantMenuData,
} from '@/modules/menu/types';

export interface MenuExperienceProps {
  businessName: string;
  neighborhood: string;
  reserveHref?: string;
  menu: RestaurantMenuData;
  initialCategorySlug?: string;
  initialQuery?: string;
  initialDietary?: readonly DietaryTag[];
  initialParamNotice?: string;
}

export function MenuExperience({
  businessName,
  neighborhood,
  reserveHref,
  menu,
  initialCategorySlug = 'all',
  initialQuery = '',
  initialDietary = [],
  initialParamNotice,
}: MenuExperienceProps) {
  const [selectedCategory, setSelectedCategory] =
    React.useState<string>(initialCategorySlug);
  const [searchQuery, setSearchQuery] = React.useState<string>(initialQuery);
  const [selectedDietary, setSelectedDietary] =
    React.useState<readonly DietaryTag[]>(initialDietary);
  const [filterNotice, setFilterNotice] = React.useState<string | undefined>(
    initialParamNotice
  );
  const [copyFeedback, setCopyFeedback] = React.useState<{
    status: 'idle' | 'copied' | 'fallback';
    url: string;
  }>({ status: 'idle', url: '' });
  const copyTimerRef = React.useRef<number | null>(null);
  const fallbackInputRef = React.useRef<HTMLInputElement | null>(null);

  const visibleCategories = React.useMemo(
    () =>
      [...menu.categories]
        .filter((c) => c.isVisible)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [menu.categories]
  );

  const filteredItems = React.useMemo(
    () =>
      filterMenuItems(menu.items, visibleCategories, {
        categorySlug: selectedCategory,
        query: searchQuery,
        dietary: selectedDietary,
      }),
    [menu.items, visibleCategories, selectedCategory, searchQuery, selectedDietary]
  );

  const groupedSections = React.useMemo(
    () => groupMenuItemsByCategory(filteredItems, visibleCategories),
    [filteredItems, visibleCategories]
  );

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    searchQuery.trim().length > 0 ||
    selectedDietary.length > 0;

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (selectedCategory !== 'all') {
      params.set('category', selectedCategory);
    }
    const trimmed = searchQuery.trim();
    if (trimmed.length > 0) {
      params.set('q', trimmed);
    }
    if (selectedDietary.length > 0) {
      params.set('dietary', selectedDietary.join(','));
    }
    const queryStr = params.toString();
    const nextUrl = `${window.location.pathname}${queryStr ? `?${queryStr}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [selectedCategory, searchQuery, selectedDietary]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (copyFeedback.status === 'fallback' && fallbackInputRef.current) {
      fallbackInputRef.current.focus();
      fallbackInputRef.current.select();
    }
  }, [copyFeedback.status]);

  const toggleDietary = (tag: DietaryTag) => {
    const result = resolveDietaryToggle(selectedDietary, tag);
    setSelectedDietary(result.tags);
    setFilterNotice(result.notice);
  };

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSelectedDietary([]);
    setFilterNotice(undefined);
  };

  const handleCopyMenuLink = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = window.location.href;
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopyFeedback({ status: 'copied', url: shareUrl });
        copyTimerRef.current = window.setTimeout(() => {
          setCopyFeedback({ status: 'idle', url: '' });
        }, 2500);
        return;
      } catch {
        setCopyFeedback({ status: 'fallback', url: shareUrl });
        return;
      }
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const succeeded = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (succeeded) {
        setCopyFeedback({ status: 'copied', url: shareUrl });
        copyTimerRef.current = window.setTimeout(() => {
          setCopyFeedback({ status: 'idle', url: '' });
        }, 2500);
        return;
      }
    } catch {
      // Fall through to manual copy box
    }

    setCopyFeedback({ status: 'fallback', url: shareUrl });
  };

  return (
    <main className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Printed Journal Masthead */}
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto flex max-w-[var(--container-editorial)] flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-4">
            <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[var(--accent-primary)] uppercase">
              {businessName} · {neighborhood} · Seasonal Menu Ledger
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(3.25rem,7.5vw,6.25rem)] leading-[0.9] font-normal text-[var(--text-primary)]">
              The kitchen <em className="italic text-[var(--accent-primary)]">ledger.</em>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Prices are listed in Indian Rupees (INR). Explore by section, search
              specific spices or ingredients, or filter by dietary profile.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyMenuLink}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 text-xs font-medium tracking-[0.06em] text-[var(--text-primary)] uppercase transition-colors hover:bg-[var(--bg-hover)]"
            >
              {copyFeedback.status === 'copied' ? (
                <>
                  <Check
                    aria-hidden="true"
                    className="size-3.5 text-[var(--status-success-fg)]"
                  />
                  <span>Menu link copied</span>
                </>
              ) : (
                <>
                  <Link2 aria-hidden="true" className="size-3.5" />
                  <span>Copy Menu Link</span>
                </>
              )}
            </button>
            {reserveHref ? (
              <Link
                href={reserveHref}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent-secondary)] px-5 text-xs font-medium tracking-[0.08em] text-[var(--accent-secondary-foreground)] uppercase transition-colors hover:bg-[var(--accent-primary)]"
              >
                <span>Reserve a Table</span>
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            ) : null}
            <span aria-live="polite" className="sr-only">
              {copyFeedback.status === 'copied'
                ? 'Menu URL copied to clipboard'
                : copyFeedback.status === 'fallback'
                  ? 'Automatic clipboard copy unavailable. Use the share link field below to copy manually.'
                  : ''}
            </span>
          </div>
        </div>

        {copyFeedback.status === 'fallback' ? (
          <div
            role="status"
            className="mx-auto mt-6 flex max-w-[var(--container-editorial)] flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-medium text-[var(--text-primary)]">
                Clipboard permission is unavailable here — copy the shareable link below:
              </p>
              <Input
                ref={fallbackInputRef}
                readOnly
                aria-label="Shareable menu URL"
                value={copyFeedback.url}
                onFocus={(e) => e.currentTarget.select()}
                className="h-9 text-xs"
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setCopyFeedback({ status: 'idle', url: '' })}
              className="self-end sm:self-center"
            >
              Dismiss
            </Button>
          </div>
        ) : null}
      </header>

      {/* Two-Column Printed Menu Body */}
      <div className="mx-auto grid max-w-[var(--container-editorial)] grid-cols-1 gap-10 px-4 py-10 sm:px-8 sm:py-14 lg:grid-cols-[276px_minmax(0,1fr)] lg:items-start">
        {/* Left Sticky Index & Dietary Controls */}
        <section
          aria-label="Menu search and filters"
          className="space-y-6 border-b border-[var(--border-hairline)] pb-6 lg:sticky lg:top-20 lg:border-b-0 lg:pb-0"
        >
          <div className="space-y-2">
            <label htmlFor="menu-search" className="sr-only">
              Search dishes, descriptions, ingredients, or categories
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <Input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(sanitizeRawSearchInput(e.target.value))}
                placeholder="Search dish or spice..."
                maxLength={80}
                className="min-h-[44px] bg-[var(--bg-elevated)] pr-9 pl-9"
              />
              {searchQuery.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              ) : null}
            </div>

            <div className="flex items-center justify-between text-xs">
              <p
                aria-live="polite"
                className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)] tabular-nums"
              >
                Showing {filteredItems.length} of {menu.items.length}
              </p>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="cursor-pointer font-medium text-[var(--accent-primary)] underline underline-offset-4"
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase">
              Sections
            </p>
            <div
              role="group"
              aria-label="Menu categories"
              className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
            >
              <button
                type="button"
                aria-pressed={selectedCategory === 'all'}
                onClick={() => setSelectedCategory('all')}
                className={cn(
                  'shrink-0 cursor-pointer border-b-2 px-2 py-2 text-left text-xs font-medium transition-colors lg:border-b-0 lg:border-l-2 lg:px-3',
                  selectedCategory === 'all'
                    ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                All Sections
              </button>
              {visibleCategories.map((category) => {
                const active = selectedCategory === category.slug;
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(category.slug)}
                    className={cn(
                      'shrink-0 cursor-pointer border-b-2 px-2 py-2 text-left text-xs font-medium transition-colors lg:border-b-0 lg:border-l-2 lg:px-3',
                      active
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase">
              Dietary Profile
            </p>
            <div className="flex flex-wrap gap-1.5">
              {DIETARY_TAG_ORDER.map((tag) => {
                const meta = DIETARY_TAG_META[tag];
                const active = selectedDietary.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleDietary(tag)}
                    className={cn(
                      'inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium transition-colors',
                      active
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    <DietaryMarkerDot tag={tag} />
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {filterNotice ? (
            <Alert variant="info" title="Dietary & Link Notice">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>{filterNotice}</span>
                <button
                  type="button"
                  onClick={() => setFilterNotice(undefined)}
                  className="cursor-pointer font-medium text-[var(--text-primary)] underline underline-offset-4"
                >
                  Dismiss
                </button>
              </div>
            </Alert>
          ) : null}
        </section>

        {/* Right Printed Ledger Pages */}
        <div className="min-w-0 space-y-14">
          {groupedSections.length === 0 ? (
            <EmptyState
              icon={<UtensilsCrossed className="size-5" />}
              title="No matching dishes found"
              description="Try clearing a dietary filter, choosing All Sections, or searching with a broader ingredient name."
              action={
                <Button type="button" variant="primary" onClick={clearAllFilters}>
                  Reset All Filters
                </Button>
              }
            />
          ) : (
            groupedSections.map((group) => (
              <section
                key={group.category.id}
                aria-labelledby={`cat-${group.category.slug}`}
                className="space-y-6"
              >
                <div className="flex flex-col justify-between gap-2 border-b-2 border-[var(--text-primary)] pb-4 sm:flex-row sm:items-end">
                  <div className="space-y-1">
                    <h2
                      id={`cat-${group.category.slug}`}
                      className="font-[family-name:var(--font-display)] text-4xl font-normal text-[var(--text-primary)] sm:text-5xl"
                    >
                      {group.category.name}
                    </h2>
                    <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                      {group.category.description}
                    </p>
                  </div>
                  <span className="shrink-0 font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] uppercase tabular-nums">
                    {group.items.length} {group.items.length === 1 ? 'plate' : 'plates'}
                  </span>
                </div>

                <div className="divide-y divide-[var(--border-hairline)]">
                  {group.items.map((item) => (
                    <MenuItemRow key={item.id} item={item} />
                  ))}
                </div>
              </section>
            ))
          )}

          <Divider />

          <Alert variant="info" title="Dietary Labels & Allergen Guidance">
            {menu.allergyDisclaimer}
          </Alert>
        </div>
      </div>
    </main>
  );
}

function DietaryMarkerDot({ tag }: { tag: DietaryTag }) {
  const colorClass =
    tag === 'non-veg'
      ? 'bg-[var(--accent-primary)]'
      : tag === 'veg' || tag === 'vegan' || tag === 'jain'
        ? 'bg-[var(--accent-secondary)]'
        : 'bg-[var(--text-muted)]';

  return (
    <span
      aria-hidden="true"
      className={cn('size-1.5 shrink-0 rounded-full', colorClass)}
    />
  );
}

function MenuItemRow({ item }: { item: MenuItem }) {
  return (
    <article
      className={cn(
        'grid grid-cols-1 gap-5 py-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start',
        !item.isAvailable && 'opacity-70'
      )}
    >
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h3 className="font-[family-name:var(--font-display)] text-2xl leading-snug font-medium text-[var(--text-primary)] sm:text-[1.75rem]">
            {item.name}
          </h3>
          {item.isFeatured && item.isAvailable ? (
            <StatusBadge variant="accent">House Signature</StatusBadge>
          ) : null}
          {!item.isAvailable ? (
            <StatusBadge variant="neutral">Unavailable Today</StatusBadge>
          ) : null}
          <span
            aria-hidden="true"
            className="menu-leader-dots hidden min-w-6 flex-1 sm:inline-block"
          />
          <span
            className={cn(
              'ml-auto shrink-0 font-[family-name:var(--font-mono)] text-base font-semibold text-[var(--text-primary)] tabular-nums',
              !item.isAvailable && 'line-through decoration-[var(--text-muted)]'
            )}
          >
            {formatInrFromPaise(item.pricePaise)}
          </span>
        </div>

        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {item.description}
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.08em] text-[var(--text-muted)] uppercase">
          {item.dietaryTags.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1.5">
              <DietaryMarkerDot tag={tag} />
              <span>{DIETARY_TAG_META[tag].label}</span>
            </span>
          ))}
        </div>

        {item.allergens?.length || item.notes ? (
          <div className="space-y-0.5 text-xs text-[var(--text-muted)]">
            {item.allergens && item.allergens.length > 0 ? (
              <p>Declared allergens: {item.allergens.join(', ')}</p>
            ) : null}
            {item.notes ? <p className="italic">{item.notes}</p> : null}
          </div>
        ) : null}
      </div>

      {item.image ? (
        <figure className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] sm:w-28">
          <Image
            src={item.image.src}
            alt={item.image.alt}
            fill
            sizes="(max-width: 640px) 100vw, 112px"
            className="object-cover object-center"
          />
        </figure>
      ) : null}
    </article>
  );
}
