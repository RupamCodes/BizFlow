'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Info,
  Link2,
  Search,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { formatInrFromPaise } from '@/lib/currency';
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

const JAIN_REVIEW_IDS = new Set([
  'dish-ghee-mushroom',
  'dish-lotus-kokum',
  'dish-ghee-podi-idli',
  'dish-appam-vegetable-stew',
  'dish-kokum-spritz',
]);

export function MenuExperience({
  businessName,
  reserveHref,
  menu,
  initialCategorySlug = 'all',
  initialQuery = '',
  initialDietary = [],
  initialParamNotice,
}: MenuExperienceProps) {
  const reduced = useReducedMotion();
  const [selectedCategory, setSelectedCategory] =
    React.useState<string>(initialCategorySlug);
  const [searchQuery, setSearchQuery] = React.useState<string>(initialQuery);
  const [selectedDietary, setSelectedDietary] =
    React.useState<readonly DietaryTag[]>(initialDietary);
  const [filterNotice, setFilterNotice] = React.useState<string | undefined>(
    initialParamNotice
  );
  const [showJainAudit, setShowJainAudit] = React.useState<boolean>(
    initialDietary.includes('jain')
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
    if (searchQuery.trim().length > 0) {
      params.set('q', searchQuery.trim());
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
    if (result.tags.includes('jain')) {
      setShowJainAudit(true);
    }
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
      // Fall through to manual copy field
    }

    setCopyFeedback({ status: 'fallback', url: shareUrl });
  };

  return (
    <main className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Compact Customer-First Editorial Menu Introduction */}
      <header className="px-4 pt-10 pb-8 sm:px-8 sm:pt-14 sm:pb-10">
        <div className="mx-auto flex max-w-[var(--container-editorial)] flex-col justify-between gap-6 border-b border-[#C8C1B4] pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.85rem,6vw,5rem)] leading-[0.96] font-normal tracking-[-0.02em] text-[#141210]">
              Kitchen &amp; Coffee Menu
            </h1>
            <p className="text-base leading-relaxed text-[#433E38]">
              Coastal Indian small plates, fermented griddle batters, wood-fire mains, and
              single-estate Chikmagalur coffee. Listed in Indian Rupees (INR) for{' '}
              {businessName}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyMenuLink}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[#C8C1B4] bg-[var(--bg-elevated)] px-4 text-sm font-medium text-[#141210] transition-colors hover:border-[#641F2B] hover:bg-[#EFECE5]"
            >
              {copyFeedback.status === 'copied' ? (
                <>
                  <Check
                    aria-hidden="true"
                    className="size-4 text-[var(--status-success-fg)]"
                  />
                  <span>Link copied</span>
                </>
              ) : (
                <>
                  <Link2 aria-hidden="true" className="size-4 text-[#641F2B]" />
                  <span>Copy Menu Link</span>
                </>
              )}
            </button>

            {reserveHref ? (
              <Link
                href={reserveHref}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-[var(--radius-sm)] bg-[#641F2B] px-5 text-sm font-medium text-[#F8F6F0] transition-colors hover:bg-[#4E1721]"
              >
                <span>Reserve a Table</span>
                <ArrowRight aria-hidden="true" className="size-4" />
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
            className="mx-auto mt-4 flex max-w-[var(--container-editorial)] flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-medium text-[var(--text-primary)]">
                Clipboard unavailable — copy this shareable link manually:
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
            >
              Dismiss
            </Button>
          </div>
        ) : null}
      </header>

      {/* Sticky Horizontal Category Navigation + Restrained Filter Toolbar (Desktop Sticky, Mobile Natural Flow) */}
      <section
        aria-label="Menu search and filters"
        className="border-b border-[#D8D2C7] bg-[#F8F6F0]/95 backdrop-blur-md md:sticky md:top-[64px] md:z-30"
      >
        <div className="mx-auto max-w-[var(--container-editorial)] space-y-3 px-4 py-3.5 sm:px-8">
          {/* Horizontal Category Tabs */}
          <div
            role="group"
            aria-label="Menu categories"
            className="flex items-center gap-1 overflow-x-auto pb-1 sm:gap-2"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={cn(
                'relative shrink-0 cursor-pointer px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                selectedCategory === 'all'
                  ? 'text-[#641F2B]'
                  : 'text-[#6B645C] hover:text-[#141210]'
              )}
            >
              <span>All Courses</span>
              {selectedCategory === 'all' ? (
                <motion.span
                  layoutId="menu-category-indicator"
                  transition={{
                    duration: reduced ? 0 : 0.24,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="absolute right-3 bottom-0 left-3 h-[2px] bg-[#641F2B]"
                />
              ) : null}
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
                    'relative shrink-0 cursor-pointer px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                    active ? 'text-[#641F2B]' : 'text-[#6B645C] hover:text-[#141210]'
                  )}
                >
                  <span>{category.name}</span>
                  {active ? (
                    <motion.span
                      layoutId="menu-category-indicator"
                      transition={{
                        duration: reduced ? 0 : 0.24,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="absolute right-3 bottom-0 left-3 h-[2px] bg-[#641F2B]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Search & Dietary Toolbar */}
          <div className="flex flex-col gap-3 border-t border-[#E5E0D7] pt-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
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
                      'inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors',
                      active
                        ? 'border-[#641F2B] bg-[#641F2B] text-[#F8F6F0]'
                        : 'border-[#D8D2C7] bg-[#FCFBF8] text-[#433E38] hover:border-[#141210]'
                    )}
                  >
                    <DietaryMarkerDot tag={tag} active={active} />
                    <span>{meta.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setShowJainAudit((v) => !v)}
                aria-expanded={showJainAudit}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 px-2 text-xs text-[#6B645C] underline underline-offset-4 hover:text-[#141210]"
              >
                <Info className="size-3.5" aria-hidden="true" />
                <span>Dietary review notes</span>
                <ChevronDown
                  className={cn(
                    'size-3.5 transition-transform',
                    showJainAudit && 'rotate-180'
                  )}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-64">
                <label htmlFor="menu-search" className="sr-only">
                  Search dishes, descriptions, ingredients, or categories
                </label>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#6B645C]"
                />
                <Input
                  id="menu-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(sanitizeRawSearchInput(e.target.value))}
                  placeholder="Search dish or ingredient..."
                  maxLength={80}
                  className="h-9 border-[#C8C1B4] bg-[#FCFBF8] pr-8 pl-9 text-sm"
                />
                {searchQuery.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#6B645C] hover:bg-[#EFECE5] hover:text-[#141210]"
                  >
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                ) : null}
              </div>

              <p
                aria-live="polite"
                className="text-xs text-[#6B645C] tabular-nums sm:whitespace-nowrap"
              >
                Showing {filteredItems.length} of {menu.items.length}
              </p>

              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="cursor-pointer text-xs font-medium text-[#641F2B] underline underline-offset-4"
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          </div>

          {filterNotice ? (
            <Alert variant="info" title="Dietary & Link Notice">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>{filterNotice}</span>
                <button
                  type="button"
                  onClick={() => setFilterNotice(undefined)}
                  className="cursor-pointer font-medium text-[#141210] underline underline-offset-4"
                >
                  Dismiss
                </button>
              </div>
            </Alert>
          ) : null}

          {showJainAudit ? (
            <div className="rounded-[var(--radius-sm)] border border-[#D8D2C7] bg-[#EFECE5] px-4 py-3 text-xs leading-relaxed text-[#433E38]">
              <strong className="font-medium text-[#141210]">
                Jain &amp; Dietary Classification Review:
              </strong>{' '}
              In this demonstration catalog, the <em>Jain</em> filter marks onion- and
              garlic-free preparation rather than strict orthodox Jain kitchen rules. Four
              tagged dishes remain flagged for owner/guest review before ordering:{' '}
              <strong>Crisp Lotus Stem &amp; Kokum Chaat</strong> (underground lotus
              rhizome), <strong>Mangalorean Ghee Roast Oyster Mushrooms</strong> (fungi),{' '}
              <strong>Smoked Kokum &amp; Nannari Tonic</strong> (nannari root extract),
              and overnight-fermented items (<strong>Kanchipuram Ghee Podi Idli</strong>,{' '}
              <strong>Lacy Hopper Appams</strong>).
            </div>
          ) : null}
        </div>
      </section>

      {/* Two-Column Printed Editorial Dining Menu */}
      <div className="mx-auto max-w-[var(--container-editorial)] px-4 py-12 sm:px-8 sm:py-16">
        <AnimatePresence mode="popLayout" initial={false}>
          {groupedSections.length === 0 ? (
            <motion.div
              key="empty-menu-results"
              initial={reduced ? false : { opacity: 0.5, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <EmptyState
                icon={<UtensilsCrossed className="size-5" />}
                title="No matching dishes found"
                description="Try clearing a dietary filter, selecting All Courses, or searching another spice."
                action={
                  <Button type="button" variant="primary" onClick={clearAllFilters}>
                    Reset All Filters
                  </Button>
                }
              />
            </motion.div>
          ) : (
            <motion.div
              key={`${selectedCategory}-${selectedDietary.join(',')}-${groupedSections.length}`}
              initial={reduced ? false : { opacity: 0.65, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-16"
            >
              {groupedSections.map((group) => (
                <section
                  key={group.category.id}
                  aria-labelledby={`cat-heading-${group.category.slug}`}
                  className="space-y-7"
                >
                  <div className="flex flex-col justify-between gap-2 border-b border-[#141210]/20 pb-4 sm:flex-row sm:items-end">
                    <div className="space-y-1">
                      <h2
                        id={`cat-heading-${group.category.slug}`}
                        className="font-[family-name:var(--font-display)] text-3xl font-normal text-[#141210] sm:text-4xl"
                      >
                        {group.category.name}
                      </h2>
                      <p className="max-w-2xl text-sm text-[#6B645C]">
                        {group.category.description}
                      </p>
                    </div>
                    <span className="text-xs text-[#6B645C] tabular-nums sm:whitespace-nowrap">
                      {group.items.length} {group.items.length === 1 ? 'dish' : 'dishes'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-x-12 gap-y-2 md:grid-cols-2">
                    {group.items.map((item) => (
                      <EditorialMenuRow
                        key={item.id}
                        item={item}
                        needsJainReview={JAIN_REVIEW_IDS.has(item.id)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quiet Allergy & Service Footnote */}
        <footer className="mt-16 border-t border-[#C8C1B4] pt-6 text-sm leading-relaxed text-[#6B645C]">
          <p>{menu.allergyDisclaimer}</p>
        </footer>
      </div>
    </main>
  );
}

function EditorialMenuRow({
  item,
  needsJainReview,
}: {
  item: MenuItem;
  needsJainReview: boolean;
}) {
  const unavailable = !item.isAvailable;
  const cropClass = item.image?.src.includes('dish-mylari-dosa')
    ? 'object-[42%_60%] scale-[1.12]'
    : item.image?.src.includes('dish-coastal-catch')
      ? 'object-[50%_54%] scale-[1.06]'
      : 'object-center';

  return (
    <article
      className={cn(
        'flex flex-col justify-between gap-4 border-b border-[#DDD8CE] py-6',
        unavailable && 'opacity-65'
      )}
    >
      <div className="flex items-start justify-between gap-5">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h3 className="font-[family-name:var(--font-display)] text-2xl leading-snug font-normal text-[#141210]">
              {item.name}
            </h3>
            {unavailable ? (
              <span className="text-xs font-medium text-[#8A560B]">
                · Unavailable today
              </span>
            ) : item.isFeatured ? (
              <span className="text-xs font-medium text-[#641F2B]">
                · House signature
              </span>
            ) : null}
          </div>

          <p className="text-sm leading-relaxed text-[#433E38]">{item.description}</p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-3">
          <span className="text-base font-medium text-[#141210] tabular-nums">
            {formatInrFromPaise(item.pricePaise)}
          </span>
          {item.image ? (
            <div className="relative h-20 w-24 overflow-hidden rounded-[var(--radius-sm)] bg-[#D8D2C7]">
              <Image
                src={item.image.src}
                alt={item.image.alt}
                fill
                sizes="96px"
                className={cn('photo-editorial-grade object-cover', cropClass)}
              />
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B645C]">
        <span>
          {item.dietaryTags.map((tag) => DIETARY_TAG_META[tag].label).join(' · ')}
        </span>
        {item.allergens && item.allergens.length > 0 ? (
          <span>· Contains {item.allergens.join(', ')}</span>
        ) : null}
        {needsJainReview ? (
          <span className="text-[#8A560B]">
            · Onion/garlic-free (verify strict Jain rules)
          </span>
        ) : item.notes ? (
          <span className="italic">· {item.notes}</span>
        ) : null}
      </div>
    </article>
  );
}

function DietaryMarkerDot({ tag, active }: { tag: DietaryTag; active: boolean }) {
  const dotColor = active
    ? '#F8F6F0'
    : tag === 'non-veg'
      ? '#641F2B'
      : tag === 'jain' || tag === 'veg' || tag === 'vegan'
        ? '#2C4A34'
        : '#8A560B';

  return (
    <span
      aria-hidden="true"
      className="size-1.5 shrink-0 rounded-full"
      style={{ backgroundColor: dotColor }}
    />
  );
}
