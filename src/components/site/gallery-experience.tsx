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

export function GalleryExperience({ businessSlug, gallery }: GalleryExperienceProps) {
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
    <main className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Clean Architectural Porcelain Gallery Opening */}
      <header className="px-4 pt-10 pb-8 sm:px-8 sm:pt-14 sm:pb-10">
        <div className="mx-auto max-w-[var(--container-editorial)] space-y-5 border-b border-[#C8C1B4] pb-8">
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(3rem,7.5vw,5.75rem)] leading-[0.95] font-normal tracking-[-0.025em] text-[#141210]">
            Architecture, Plate &amp; Ritual
          </h1>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <p className="max-w-lg text-base leading-relaxed text-[#433E38]">
              {gallery.description}
            </p>
            <p className="text-sm text-[#6B645C] tabular-nums">
              {gallery.entries.length} photographs · Select any frame to enlarge
            </p>
          </div>
        </div>
      </header>

      {/* Restrained Horizontal Exhibition Filter Bar */}
      <section aria-label="Filter photography">
        <div className="mx-auto flex max-w-[var(--container-editorial)] flex-wrap items-center justify-between gap-4 px-4 pb-6 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={activeCategory === 'all'}
              onClick={() => {
                setSelectedIndex(null);
                setActiveCategory('all');
              }}
              className={cn(
                'relative cursor-pointer px-3 py-2 text-sm font-medium transition-colors',
                activeCategory === 'all'
                  ? 'text-[#641F2B]'
                  : 'text-[#6B645C] hover:text-[#141210]'
              )}
            >
              All Photographs
              {activeCategory === 'all' ? (
                <motion.span
                  layoutId="gallery-cat-bar"
                  className="absolute right-3 bottom-0 left-3 h-[2px] bg-[#641F2B]"
                />
              ) : null}
            </button>

            {GALLERY_CATEGORY_ORDER.map((categoryKey) => {
              const active = activeCategory === categoryKey;
              return (
                <button
                  key={categoryKey}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedIndex(null);
                    setActiveCategory(categoryKey);
                  }}
                  className={cn(
                    'relative cursor-pointer px-3 py-2 text-sm font-medium transition-colors',
                    active ? 'text-[#641F2B]' : 'text-[#6B645C] hover:text-[#141210]'
                  )}
                >
                  {GALLERY_CATEGORY_LABELS[categoryKey]}
                  {active ? (
                    <motion.span
                      layoutId="gallery-cat-bar"
                      className="absolute right-3 bottom-0 left-3 h-[2px] bg-[#641F2B]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#6B645C] tabular-nums">
            Showing {filteredEntries.length}{' '}
            {filteredEntries.length === 1 ? 'frame' : 'frames'}
          </p>
        </div>
      </section>

      {/* Frameless Exhibition Rhythm */}
      <section className="px-4 pb-20 sm:px-8 sm:pb-24">
        <div className="mx-auto max-w-[var(--container-editorial)] space-y-16">
          <div className="grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-12 md:items-start">
            {filteredEntries.map((entry, index) => {
              const isWide = index % 4 === 0 || index % 4 === 3;
              const isDropped = index % 4 === 1;
              const colSpan = isWide ? 'md:col-span-7' : 'md:col-span-5';
              const cropAdjustment = entry.image.src.includes('dish-mylari-dosa')
                ? 'object-[42%_60%] scale-[1.12]'
                : entry.image.src.includes('dish-coastal-catch')
                  ? 'object-[50%_54%] scale-[1.06]'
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
                        'relative w-full overflow-hidden rounded-[var(--radius-sm)] bg-[#D8D2C7]',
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
                      className="pointer-events-none absolute right-3 bottom-3 inline-flex size-9 items-center justify-center rounded-full bg-[#141210]/80 text-[#F8F6F0] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    >
                      <Expand className="size-4" />
                    </span>
                  </button>

                  <figcaption className="space-y-1 pt-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span className="min-w-0 font-[family-name:var(--font-display)] text-2xl leading-snug font-normal text-[#141210] transition-colors group-hover:text-[#641F2B]">
                        {entry.title}
                      </span>
                      <span className="text-xs text-[#6B645C]">
                        {GALLERY_CATEGORY_LABELS[entry.category]}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#433E38]">
                      {entry.caption}
                    </p>
                    <p className="text-xs text-[#6B645C]">
                      Photo: {entry.attribution.author} ({entry.attribution.licenseName})
                    </p>
                  </figcaption>
                </motion.figure>
              );
            })}
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-[#C8C1B4] pt-6 text-sm text-[#6B645C] sm:flex-row sm:items-center">
            <p>
              Full open-license credits live on{' '}
              <Link
                href={`/s/${businessSlug}/credits`}
                className="font-medium text-[#141210] underline decoration-[#C8C1B4] underline-offset-4 hover:text-[#641F2B]"
              >
                Photography Credits
              </Link>
              .
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <Link
                href={`/s/${businessSlug}/reservations`}
                className="font-medium text-[#641F2B] underline underline-offset-4 hover:text-[#4E1721]"
              >
                Reserve a Table
              </Link>
              <Link
                href={`/s/${businessSlug}/contact?category=private-dining`}
                className="font-medium text-[#141210] underline underline-offset-4 hover:text-[#641F2B]"
              >
                Private Dining Enquiries
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Immersive Frameless Ink Cinema Lightbox */}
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
            className="fixed inset-0 z-50 bg-[#141210]/94 backdrop-blur-sm"
          />
          <DialogPrimitive.Content
            data-theme={theme}
            data-mode={theme === 'dashboard' ? mode : undefined}
            data-overlay="true"
            style={{ backgroundColor: '#141210', color: '#F8F6F0', ...scopeStyle }}
            onCloseAutoFocus={(event) => {
              if (lastTriggerRef.current?.isConnected) {
                event.preventDefault();
                lastTriggerRef.current.focus();
              }
            }}
            className={cn(
              'fixed top-1/2 left-1/2 z-50 flex max-h-[94dvh] w-[calc(100%-1.5rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 flex-col justify-between overflow-y-auto rounded-[var(--radius-sm)] bg-[#141210] p-4 text-[#F8F6F0] focus:outline-none sm:p-8',
              scopeClassName
            )}
          >
            {activeEntry ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-xs text-[#CBC4B8]">
                    <span className="text-[#D99532] tabular-nums">
                      Plate {String((selectedIndex ?? 0) + 1).padStart(2, '0')} /{' '}
                      {String(filteredEntries.length).padStart(2, '0')}
                    </span>
                    <span>·</span>
                    <span>{GALLERY_CATEGORY_LABELS[activeEntry.category]}</span>
                  </div>

                  <DialogPrimitive.Close
                    aria-label="Close lightbox"
                    className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#F8F6F0]/20 bg-transparent text-[#F8F6F0] transition-colors hover:border-[#F8F6F0] hover:bg-[#641F2B]"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </DialogPrimitive.Close>
                </div>

                <div className="relative aspect-[16/10] max-h-[65dvh] w-full overflow-hidden rounded-[var(--radius-sm)] bg-[#141210]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeEntry.id}
                      initial={reduced ? false : { opacity: 0.35, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduced ? undefined : { opacity: 0.2 }}
                      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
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

                <div className="flex flex-col justify-between gap-5 border-t border-[#F8F6F0]/12 pt-4 md:flex-row md:items-end">
                  <div className="space-y-1.5">
                    <DialogPrimitive.Title className="font-[family-name:var(--font-display)] text-2xl font-normal text-[#F8F6F0] sm:text-3xl">
                      {activeEntry.title}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="max-w-2xl text-sm leading-relaxed text-[#CBC4B8]">
                      {activeEntry.caption}
                    </DialogPrimitive.Description>
                    <p className="pt-0.5 text-xs text-[#D99532]">
                      Credit: {activeEntry.attribution.author} ·{' '}
                      <a
                        href={activeEntry.attribution.licenseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4 hover:text-[#F8F6F0]"
                      >
                        {activeEntry.attribution.licenseName}
                      </a>{' '}
                      ·{' '}
                      <a
                        href={activeEntry.attribution.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4 hover:text-[#F8F6F0]"
                      >
                        Original Source
                      </a>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={showPrevious}
                      aria-label="Previous gallery plate"
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[#F8F6F0]/22 bg-transparent px-4 text-xs font-medium text-[#F8F6F0] transition-colors hover:border-[#F8F6F0] hover:bg-[#641F2B]"
                    >
                      <ArrowLeft className="size-3.5" aria-hidden="true" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      onClick={showNext}
                      aria-label="Next gallery plate"
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[#F8F6F0]/22 bg-transparent px-4 text-xs font-medium text-[#F8F6F0] transition-colors hover:border-[#F8F6F0] hover:bg-[#641F2B]"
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
