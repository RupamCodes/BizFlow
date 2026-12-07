'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Expand } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { MediaFrame } from '@/components/site/media-frame';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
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

export function GalleryExperience({
  businessSlug,
  businessName,
  neighborhood,
  gallery,
}: GalleryExperienceProps) {
  const reduced = useReducedMotion();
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

  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showPrevious();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showNext();
    }
  };

  return (
    <main className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Dark Botanical Forest Gallery Opening */}
      <header className="bg-[#161D19] px-4 py-14 text-[#F7F3EB] sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[var(--container-editorial)] space-y-6">
          <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.14em] text-[#EC7E5A] uppercase">
            {businessName} · {neighborhood} · Visual Archive
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(3.25rem,8.5vw,7rem)] leading-[0.88] font-normal">
            The collected <em className="italic text-[#E3CEB1]">moments.</em>
          </h1>
          <div className="flex flex-col justify-between gap-4 border-t border-white/14 pt-6 sm:flex-row sm:items-end">
            <p className="max-w-lg text-sm leading-relaxed text-[#BFC7BD] sm:text-base">
              {gallery.description}
            </p>
            <p className="font-[family-name:var(--font-mono)] text-xs text-[#8ED5AD] uppercase">
              {gallery.entries.length} Curated Plates · Click any frame to inspect
            </p>
          </div>
        </div>
      </header>

      {/* Gallery Category Filter Bar */}
      <section
        aria-label="Gallery category filter"
        className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-4 sm:px-8"
      >
        <div className="mx-auto flex max-w-[var(--container-editorial)] flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Gallery categories"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            <button
              type="button"
              aria-pressed={activeCategory === 'all'}
              onClick={() => {
                setActiveCategory('all');
                setSelectedIndex(null);
              }}
              className={cn(
                'min-h-[40px] cursor-pointer border-b-2 px-1 text-xs font-medium tracking-[0.06em] uppercase transition-colors',
                activeCategory === 'all'
                  ? 'border-[var(--accent-primary)] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              All Frames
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
                    'min-h-[40px] cursor-pointer border-b-2 px-1 text-xs font-medium tracking-[0.06em] uppercase transition-colors',
                    active
                      ? 'border-[var(--accent-primary)] text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {GALLERY_CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>

          <p className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] tabular-nums">
            {filteredEntries.length}{' '}
            {filteredEntries.length === 1 ? 'photograph' : 'photographs'}
          </p>
        </div>
      </section>

      {/* Asymmetric Contact-Sheet Grid */}
      <section className="px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-[var(--container-editorial)] space-y-12">
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-12 md:items-start">
            {filteredEntries.map((entry, index) => {
              const isWide = index % 5 === 0;
              const isOffsetRight = index % 3 === 1;
              return (
                <motion.figure
                  key={entry.id}
                  layout={!reduced}
                  initial={reduced ? false : { opacity: 0.92, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    'group flex flex-col gap-3',
                    isWide
                      ? 'md:col-span-7'
                      : isOffsetRight
                        ? 'md:col-span-5 md:mt-10'
                        : 'md:col-span-6'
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
                    <MediaFrame aspect={entry.aspect}>
                      <Image
                        src={entry.image.src}
                        alt={entry.image.alt}
                        fill
                        priority={index < 2}
                        sizes={
                          isWide
                            ? '(max-width: 768px) 100vw, 58vw'
                            : '(max-width: 768px) 100vw, 45vw'
                        }
                        className="object-cover object-center transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
                      />
                    </MediaFrame>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 bottom-3 inline-flex size-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 text-[var(--text-primary)] opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                    >
                      <Expand className="size-3.5" />
                    </span>
                  </button>

                  <figcaption className="space-y-1 border-t border-[var(--border-hairline)] pt-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-[family-name:var(--font-display)] text-2xl leading-snug font-medium text-[var(--text-primary)]">
                        {entry.title}
                      </span>
                      <span className="shrink-0 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
                        Plate {String(index + 1).padStart(2, '0')} ·{' '}
                        {GALLERY_CATEGORY_LABELS[entry.category]}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {entry.caption}
                    </p>
                  </figcaption>
                </motion.figure>
              );
            })}
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
            <p>
              All photographs are openly licensed and credited on our{' '}
              <Link
                href={`/s/${businessSlug}/credits`}
                className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent-primary)]"
              >
                Photography &amp; Attribution Credits
              </Link>{' '}
              page.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={`/s/${businessSlug}/reservations`}
                className="font-medium text-[var(--accent-primary)] underline underline-offset-4 hover:text-[var(--accent-primary-hover)]"
              >
                Reserve a Table
              </Link>
              <Link
                href={`/s/${businessSlug}/contact?category=private-dining`}
                className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent-primary)]"
              >
                Private Dining Enquiries
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Accessible Lightbox Dialog */}
      <Dialog
        open={activeEntry !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedIndex(null);
        }}
      >
        <DialogContent
          onKeyDown={handleDialogKeyDown}
          onCloseAutoFocus={(event) => {
            if (lastTriggerRef.current?.isConnected) {
              event.preventDefault();
              lastTriggerRef.current.focus();
            }
          }}
          className="max-w-4xl p-4 sm:p-6"
        >
          {activeEntry ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
                <div className="flex items-center gap-2.5">
                  <StatusBadge variant="neutral">
                    {GALLERY_CATEGORY_LABELS[activeEntry.category]}
                  </StatusBadge>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] tabular-nums">
                    {(selectedIndex ?? 0) + 1} / {filteredEntries.length}
                  </span>
                </div>
              </div>

              <div className="relative aspect-[3/2] max-h-[65dvh] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <Image
                  src={activeEntry.image.src}
                  alt={activeEntry.image.alt}
                  fill
                  sizes="(max-width: 1024px) 95vw, 840px"
                  className="object-contain"
                />
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                  <DialogTitle className="font-[family-name:var(--font-display)] text-2xl font-normal sm:text-3xl">
                    {activeEntry.title}
                  </DialogTitle>
                  <DialogDescription>{activeEntry.caption}</DialogDescription>
                  <p className="pt-1 text-xs text-[var(--text-muted)]">
                    Photo by {activeEntry.attribution.author} ·{' '}
                    <a
                      href={activeEntry.attribution.licenseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 hover:text-[var(--accent-primary)]"
                    >
                      {activeEntry.attribution.licenseName}
                    </a>{' '}
                    ·{' '}
                    <a
                      href={activeEntry.attribution.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 hover:text-[var(--accent-primary)]"
                    >
                      Original source
                    </a>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={showPrevious}
                    aria-label="Previous photograph"
                    className="min-h-[44px]"
                  >
                    <ArrowLeft aria-hidden="true" />
                    <span>Prev</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={showNext}
                    aria-label="Next photograph"
                    className="min-h-[44px]"
                  >
                    <span>Next</span>
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </main>
  );
}
