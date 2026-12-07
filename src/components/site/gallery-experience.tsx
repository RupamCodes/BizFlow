'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useThemeScope } from '@/components/ui/theme-scope';
import { cn } from '@/lib/cn';
import {
  GALLERY_CATEGORY_LABELS,
  GALLERY_CATEGORY_ORDER,
  type GalleryCategory,
  type RestaurantGalleryData,
} from '@/modules/gallery/types';

export interface GalleryExperienceProps {
  businessSlug: string;
  businessName: string;
  neighborhood: string;
  gallery: RestaurantGalleryData;
}

const ASPECT_CLASSES: Record<string, string> = {
  '4/3': 'aspect-[4/3]',
  '3/2': 'aspect-[3/2]',
  '3/4': 'aspect-[3/4]',
  '4/5': 'aspect-[4/5]',
  '16/9': 'aspect-[16/9]',
};

export function GalleryExperience({
  businessSlug,
  businessName,
  neighborhood,
  gallery,
}: GalleryExperienceProps) {
  const reduced = useReducedMotion();
  const { theme, mode, scopeClassName, scopeStyle } = useThemeScope();
  const [activeCategory, setActiveCategory] = React.useState<'all' | GalleryCategory>(
    'all'
  );
  const [selectedIndex, setSelectedIndex] = React.useState<number | null>(null);
  const lastTriggerRef = React.useRef<HTMLButtonElement | null>(null);

  const filteredEntries = React.useMemo(() => {
    const ordered = [...gallery.entries].sort((a, b) => a.displayOrder - b.displayOrder);
    if (activeCategory === 'all') {
      return ordered;
    }
    return ordered.filter((entry) => entry.category === activeCategory);
  }, [gallery.entries, activeCategory]);

  const activeEntry =
    selectedIndex !== null ? (filteredEntries[selectedIndex] ?? null) : null;

  const showPrevious = React.useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || filteredEntries.length === 0) return prev;
      return (prev - 1 + filteredEntries.length) % filteredEntries.length;
    });
  }, [filteredEntries.length]);

  const showNext = React.useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || filteredEntries.length === 0) return prev;
      return (prev + 1) % filteredEntries.length;
    });
  }, [filteredEntries.length]);

  React.useEffect(() => {
    if (!activeEntry) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showPrevious();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEntry, showPrevious, showNext]);

  return (
    <main className="luxury-paper-grain bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Black Cherry Exhibition Opening Header */}
      <header className="border-b border-[#C3A272]/25 bg-[#190F12] px-4 py-14 text-[#F3E9D8] sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[var(--container-editorial)] space-y-6">
          <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.18em] text-[#C3A272] uppercase">
            {businessName} · {neighborhood} · Exhibition Monograph
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.75rem,8vw,6.8rem)] leading-[0.94] font-normal sm:leading-[0.9]">
            The collected <em className="italic text-[#C3A272]">moments.</em>
          </h1>
          <div className="flex flex-col justify-between gap-4 border-t border-[#C3A272]/25 pt-6 sm:flex-row sm:items-end">
            <p className="max-w-lg text-sm leading-relaxed text-[#D5C4B1] sm:text-base">
              {gallery.description}
            </p>
            <p className="font-[family-name:var(--font-mono)] text-xs text-[#C3A272] uppercase">
              {gallery.entries.length} Curated Plates · Select any frame to enter gallery
              view
            </p>
          </div>
        </div>
      </header>

      {/* Filter Bar with Motion Shared Layout Marker */}
      <section
        aria-label="Gallery category filters"
        className="border-b border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 sm:px-8"
      >
        <div className="mx-auto flex max-w-[var(--container-editorial)] flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              aria-pressed={activeCategory === 'all'}
              onClick={() => {
                setActiveCategory('all');
                setSelectedIndex(null);
              }}
              className={cn(
                'relative min-h-[40px] cursor-pointer px-1 font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.12em] uppercase transition-colors',
                activeCategory === 'all'
                  ? 'text-[#190F12]'
                  : 'text-[var(--text-secondary)] hover:text-[#190F12]'
              )}
            >
              <span>All Frames</span>
              {activeCategory === 'all' ? (
                <motion.span
                  layoutId="gallery-filter-rule"
                  transition={{ duration: reduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#A34537]"
                />
              ) : null}
            </button>

            {GALLERY_CATEGORY_ORDER.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setActiveCategory(cat);
                    setSelectedIndex(null);
                  }}
                  className={cn(
                    'relative min-h-[40px] cursor-pointer px-1 font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.12em] uppercase transition-colors',
                    active
                      ? 'text-[#190F12]'
                      : 'text-[var(--text-secondary)] hover:text-[#190F12]'
                  )}
                >
                  <span>{GALLERY_CATEGORY_LABELS[cat]}</span>
                  {active ? (
                    <motion.span
                      layoutId="gallery-filter-rule"
                      transition={{
                        duration: reduced ? 0 : 0.24,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#A34537]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <p className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-gold-ink)] uppercase tabular-nums">
            {filteredEntries.length}{' '}
            {filteredEntries.length === 1 ? 'photograph' : 'photographs'}
          </p>
        </div>
      </section>

      {/* Asymmetric Exhibition Plates */}
      <section className="px-4 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[var(--container-editorial)] space-y-14">
          <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-12 md:items-start">
            {filteredEntries.map((entry, index) => {
              const isWide = index % 4 === 0 || index % 4 === 3;
              const isDropped = index % 4 === 1;
              const colSpan = isWide ? 'md:col-span-7' : 'md:col-span-5';
              const cropAdjustment = entry.image.src.includes('dish-mylari-dosa')
                ? 'object-[42%_62%] scale-[1.12]'
                : entry.image.src.includes('dish-coastal-fish')
                  ? 'object-center scale-[1.1]'
                  : 'object-center';

              return (
                <motion.figure
                  key={entry.id}
                  layout
                  initial={{ clipPath: 'inset(0% 0% 7% 0%)', opacity: 0.9, scale: 1.02 }}
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, scale: 1 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    'group flex min-w-0 flex-col gap-3',
                    colSpan,
                    isDropped && 'md:mt-14'
                  )}
                >
                  <button
                    type="button"
                    onClick={(event) => {
                      lastTriggerRef.current = event.currentTarget;
                      setSelectedIndex(index);
                    }}
                    aria-label={`Inspect ${entry.title} in lightbox`}
                    className="relative block w-full cursor-pointer text-left focus-visible:outline-offset-4"
                  >
                    <div
                      className={cn(
                        'relative w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[#190F12]',
                        ASPECT_CLASSES[entry.aspect] ?? 'aspect-[4/3]'
                      )}
                    >
                      <Image
                        src={entry.image.src}
                        alt={entry.image.alt}
                        fill
                        loading="eager"
                        priority={index < 2}
                        sizes={
                          isWide
                            ? '(max-width: 768px) 100vw, 58vw'
                            : '(max-width: 768px) 100vw, 42vw'
                        }
                        className={cn(
                          'photo-editorial-grade object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.04]',
                          cropAdjustment
                        )}
                      />
                    </div>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 bottom-3 inline-flex size-10 items-center justify-center rounded-[var(--radius-sm)] border border-[#C3A272]/60 bg-[#190F12]/90 text-[#F3E9D8] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    >
                      <Expand className="size-4" />
                    </span>
                  </button>

                  <figcaption className="space-y-1.5 border-t border-[var(--border-strong)] pt-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span className="min-w-0 font-[family-name:var(--font-display)] text-2xl leading-snug font-medium text-[#190F12] transition-colors group-hover:text-[#A34537]">
                        {entry.title}
                      </span>
                      <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--accent-gold-ink)] uppercase">
                        Plate {String(index + 1).padStart(2, '0')} ·{' '}
                        {GALLERY_CATEGORY_LABELS[entry.category]}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {entry.caption}
                    </p>
                    <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.06em] text-[var(--text-muted)]">
                      Attribution: {entry.attribution.author} ·{' '}
                      {entry.attribution.licenseName}
                    </p>
                  </figcaption>
                </motion.figure>
              );
            })}
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-[var(--border-strong)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
            <p>
              Every exhibition frame is openly licensed and archived on{' '}
              <Link
                href={`/s/${businessSlug}/credits`}
                className="font-medium text-[#190F12] underline decoration-[#C3A272] underline-offset-4 hover:text-[#A34537]"
              >
                Photography &amp; Attribution Credits
              </Link>
              .
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link
                href={`/s/${businessSlug}/reservations`}
                className="font-medium text-[#A34537] underline underline-offset-4 hover:text-[#873529]"
              >
                Reserve a Table
              </Link>
              <Link
                href={`/s/${businessSlug}/contact?category=private-dining`}
                className="font-medium text-[#190F12] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[#A34537]"
              >
                Private Dining Enquiries
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Immersive Black Cherry Cinema Lightbox */}
      <DialogPrimitive.Root
        open={activeEntry !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedIndex(null);
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay
            data-theme={theme}
            data-mode={theme === 'dashboard' ? mode : undefined}
            data-overlay="true"
            className="fixed inset-0 z-50 bg-[#120A0D]/92 backdrop-blur-sm"
          />
          <DialogPrimitive.Content
            data-theme={theme}
            data-mode={theme === 'dashboard' ? mode : undefined}
            data-overlay="true"
            style={{ backgroundColor: '#190F12', color: '#F3E9D8', ...scopeStyle }}
            onCloseAutoFocus={(event) => {
              if (lastTriggerRef.current?.isConnected) {
                event.preventDefault();
                lastTriggerRef.current.focus();
              }
            }}
            className={cn(
              'fixed top-1/2 left-1/2 z-50 max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[var(--radius-sm)] border border-[#C3A272]/45 bg-[#190F12] p-4 text-[#F3E9D8] shadow-[var(--shadow-overlay)] focus:outline-none sm:p-8',
              scopeClassName
            )}
          >
            {activeEntry ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4 border-b border-[#C3A272]/25 pb-4">
                  <div className="flex flex-wrap items-center gap-3 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.16em] uppercase">
                    <span className="text-[#C3A272]">
                      Plate {String((selectedIndex ?? 0) + 1).padStart(2, '0')} /{' '}
                      {String(filteredEntries.length).padStart(2, '0')}
                    </span>
                    <span className="text-[#D5C4B1]/60">·</span>
                    <span className="text-[#F3E9D8]">
                      {GALLERY_CATEGORY_LABELS[activeEntry.category]}
                    </span>
                  </div>

                  <DialogPrimitive.Close
                    aria-label="Close lightbox"
                    className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#C3A272]/45 bg-[#481923]/60 text-[#F3E9D8] transition-colors hover:border-[#F3E9D8] hover:bg-[#A34537]"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </DialogPrimitive.Close>
                </div>

                <div className="relative aspect-[16/10] max-h-[60dvh] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[#C3A272]/30 bg-[#120A0D]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeEntry.id}
                      initial={reduced ? false : { opacity: 0.3, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduced ? undefined : { opacity: 0.25 }}
                      transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                      className="relative size-full"
                    >
                      <Image
                        src={activeEntry.image.src}
                        alt={activeEntry.image.alt}
                        fill
                        loading="eager"
                        sizes="(max-width: 1024px) 95vw, 960px"
                        className="photo-editorial-grade object-contain"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex flex-col justify-between gap-6 border-t border-[#C3A272]/20 pt-4 md:flex-row md:items-end">
                  <div className="space-y-1.5">
                    <DialogPrimitive.Title className="font-[family-name:var(--font-display)] text-2xl font-normal text-[#F3E9D8] sm:text-3xl">
                      {activeEntry.title}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="max-w-2xl text-sm leading-relaxed text-[#D5C4B1]">
                      {activeEntry.caption}
                    </DialogPrimitive.Description>
                    <p className="pt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#C3A272]">
                      Credit: {activeEntry.attribution.author} ·{' '}
                      <a
                        href={activeEntry.attribution.licenseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4 hover:text-[#F3E9D8]"
                      >
                        {activeEntry.attribution.licenseName}
                      </a>{' '}
                      ·{' '}
                      <a
                        href={activeEntry.attribution.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4 hover:text-[#F3E9D8]"
                      >
                        Original Source
                      </a>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={showPrevious}
                      aria-label="Previous photograph"
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[#C3A272]/45 bg-[#481923]/60 px-4 text-xs font-medium tracking-[0.12em] text-[#F3E9D8] uppercase transition-colors hover:border-[#C3A272] hover:bg-[#481923]"
                    >
                      <ArrowLeft className="size-3.5" aria-hidden="true" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      onClick={showNext}
                      aria-label="Next photograph"
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[#C3A272]/45 bg-[#481923]/60 px-4 text-xs font-medium tracking-[0.12em] text-[#F3E9D8] uppercase transition-colors hover:border-[#C3A272] hover:bg-[#481923]"
                    >
                      <span>Next</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </main>
  );
}
