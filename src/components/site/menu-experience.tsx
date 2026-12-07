'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, Link2, Search, UtensilsCrossed, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatInrFromPaise } from '@/lib/currency';
import {
  EditorialContainer,
  EditorialSection,
} from '@/components/site/editorial-container';
import { MediaFrame } from '@/components/site/media-frame';
import { RestaurantCta } from '@/components/site/restaurant-cta';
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

  // Keep shareable URL query string synchronized without triggering full page reloads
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

    // Fallback when modern Clipboard API is absent (for example insecure HTTP origin)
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
    <main className="restaurant-menu-experience">
      {/* Editorial Menu Header */}
      <EditorialSection
        spacing="sm"
        surface="stone"
        className="restaurant-menu-masthead border-b border-[var(--border-hairline)] pt-10 pb-10 sm:pt-14 sm:pb-12"
      >
        <EditorialContainer>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--accent-primary)] uppercase">
                {businessName} · {neighborhood}
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-4xl leading-[1.06] tracking-[var(--tracking-tight)] text-[var(--text-primary)] sm:text-5xl">
                Seasonal Kitchen &amp; Coffee Counter Menu
              </h1>
              <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                Prices are listed in Indian Rupees (INR). Explore by section, search
                specific spices or ingredients, or filter by dietary profile.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleCopyMenuLink}
                className="min-h-[var(--control-touch)]"
              >
                {copyFeedback.status === 'copied' ? (
                  <>
                    <Check
                      aria-hidden="true"
                      className="text-[var(--status-success-fg)]"
                    />
                    <span>Menu link copied</span>
                  </>
                ) : (
                  <>
                    <Link2 aria-hidden="true" />
                    <span>Copy Menu Link</span>
                  </>
                )}
              </Button>
              {reserveHref ? (
                <RestaurantCta asChild tone="primary" size="md">
                  <Link href={reserveHref}>
                    <span>Reserve a Table</span>
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </RestaurantCta>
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
              className="mt-5 flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-xs font-medium text-[var(--text-primary)]">
                  Clipboard permission is unavailable here — copy the shareable link
                  below:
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
        </EditorialContainer>
      </EditorialSection>

      {/* Filter & Navigation Bar */}
      <section
        aria-label="Menu search and filters"
        className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
      >
        <EditorialContainer className="space-y-5 py-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Accessible Search Box */}
            <div className="relative w-full md:max-w-sm">
              <label htmlFor="menu-search" className="sr-only">
                Search dishes, descriptions, ingredients, or categories
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <Input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(sanitizeRawSearchInput(e.target.value))}
                placeholder="Search dish, spice, or ingredient..."
                maxLength={80}
                className="min-h-[var(--control-touch)] pr-10 pl-9"
              />
              {searchQuery.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              ) : null}
            </div>

            {/* Result Counter & Clear */}
            <div className="flex flex-wrap items-center justify-between gap-3 md:justify-end">
              <p
                aria-live="polite"
                className="text-xs font-medium tracking-wide text-[var(--text-muted)] tabular-nums"
              >
                Showing {filteredItems.length} of {menu.items.length} items
              </p>
              {hasActiveFilters ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)]"
                >
                  Clear all filters
                </Button>
              ) : null}
            </div>
          </div>

          {/* Category Navigation */}
          <div className="space-y-2">
            <p className="text-[11px] font-medium tracking-[var(--tracking-wider)] text-[var(--text-muted)] uppercase">
              Sections
            </p>
            <div
              role="group"
              aria-label="Menu categories"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[var(--border-hairline)] pb-3"
            >
              <button
                type="button"
                aria-pressed={selectedCategory === 'all'}
                onClick={() => setSelectedCategory('all')}
                className={cn(
                  'min-h-[var(--control-touch)] cursor-pointer border-b-2 px-1 text-sm transition-colors sm:min-h-8',
                  selectedCategory === 'all'
                    ? 'border-[var(--accent-primary)] font-medium text-[var(--text-primary)]'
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
                      'min-h-[var(--control-touch)] cursor-pointer border-b-2 px-1 text-sm transition-colors sm:min-h-8',
                      active
                        ? 'border-[var(--accent-primary)] font-medium text-[var(--text-primary)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dietary Filters */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="mr-1 text-[11px] font-medium tracking-[var(--tracking-wider)] text-[var(--text-muted)] uppercase">
              Dietary Profile:
            </span>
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
                    'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 text-xs font-medium transition-colors',
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-subtle)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <DietaryMarkerDot tag={tag} />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>

          {filterNotice ? (
            <Alert variant="info" title="Dietary & Link Filter Notice">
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
        </EditorialContainer>
      </section>

      {/* Menu Listings */}
      <EditorialSection spacing="md" surface="canvas">
        <EditorialContainer className="space-y-14">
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
                className="space-y-8"
              >
                <div className="flex flex-col gap-2 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end sm:justify-between">
                  <div className="space-y-1">
                    <h2
                      id={`cat-${group.category.slug}`}
                      className="font-[family-name:var(--font-display)] text-3xl tracking-[var(--tracking-tight)] text-[var(--text-primary)] sm:text-4xl"
                    >
                      {group.category.name}
                    </h2>
                    <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                      {group.category.description}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium tracking-wider text-[var(--text-muted)] uppercase tabular-nums">
                    {group.items.length} {group.items.length === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
                  {group.items.map((item) => (
                    <MenuItemRow key={item.id} item={item} />
                  ))}
                </div>
              </section>
            ))
          )}

          <Divider />

          {/* Allergy Disclaimer — Clearly separated from dietary tags */}
          <Alert variant="info" title="Dietary Labels & Allergen Guidance">
            {menu.allergyDisclaimer}
          </Alert>
        </EditorialContainer>
      </EditorialSection>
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
        'flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6',
        !item.isAvailable && 'opacity-75'
      )}
    >
      {item.image ? (
        <MediaFrame aspect="4/3" className="max-w-sm">
          <Image
            src={item.image.src}
            alt={item.image.alt}
            fill
            sizes="(max-width: 768px) 100vw, 384px"
            className="object-cover object-center"
          />
        </MediaFrame>
      ) : null}

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-[family-name:var(--font-display)] text-2xl leading-snug text-[var(--text-primary)]">
              {item.name}
            </h3>
            {item.isFeatured && item.isAvailable ? (
              <StatusBadge variant="accent">House Signature</StatusBadge>
            ) : null}
            {!item.isAvailable ? (
              <StatusBadge variant="neutral">Unavailable Today</StatusBadge>
            ) : null}
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {item.description}
          </p>
        </div>

        <span
          className={cn(
            'shrink-0 pt-1 text-base font-medium text-[var(--text-primary)] tabular-nums',
            !item.isAvailable && 'line-through decoration-[var(--text-muted)]'
          )}
        >
          {formatInrFromPaise(item.pricePaise)}
        </span>
      </div>

      {/* Declared dietary profile tags (always labeled in text) */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium tracking-[var(--tracking-wide)] text-[var(--text-muted)] uppercase">
        {item.dietaryTags.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1.5">
            <DietaryMarkerDot tag={tag} />
            <span>{DIETARY_TAG_META[tag].label}</span>
          </span>
        ))}
      </div>

      {/* Distinct allergen & seasonal note */}
      {item.allergens?.length || item.notes ? (
        <div className="space-y-0.5 text-xs text-[var(--text-muted)]">
          {item.allergens && item.allergens.length > 0 ? (
            <p>Declared allergens: {item.allergens.join(', ')}</p>
          ) : null}
          {item.notes ? <p className="italic">{item.notes}</p> : null}
        </div>
      ) : null}
    </article>
  );
}
