'use client';

import * as React from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { formatInrFromPaise } from '@/lib/currency';
import { DIETARY_TAG_META, type MenuItem } from '@/modules/menu/types';

export interface DishStageProps {
  dishes: readonly MenuItem[];
  categoryNamesById: Readonly<Record<string, string>>;
}

function getEditorialCropClass(src: string): string {
  if (src.includes('dish-mylari-dosa')) {
    return 'object-[42%_62%] scale-[1.14]';
  }
  if (src.includes('dish-coastal-fish')) {
    return 'object-center scale-[1.14]';
  }
  return 'object-center';
}

export function DishStage({ dishes, categoryNamesById }: DishStageProps) {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const activeDish = dishes[selectedIndex];

  if (!activeDish) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Touch-friendly Compact Selector Strip for Small Viewports */}
      <div
        role="tablist"
        aria-label="Signature dishes"
        className="flex gap-2 overflow-x-auto pb-1 lg:hidden"
      >
        {dishes.map((dish, index) => {
          const isSelected = index === selectedIndex;
          return (
            <button
              key={`pill-${dish.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedIndex(index)}
              className={cn(
                'min-h-[40px] shrink-0 cursor-pointer rounded-[var(--radius-sm)] border px-3.5 py-2 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.08em] uppercase transition-colors',
                isSelected
                  ? 'border-[#190F12] bg-[#190F12] text-[#F3E9D8]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
              )}
            >
              0{index + 1} · {dish.name.split(' ').slice(0, 2).join(' ')}
            </button>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left Photographic Atelier Frame */}
        <div className="lg:col-span-6">
          <div
            data-testid="dish-stage-preview"
            className="relative aspect-[5/4] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[#C3A272]/45 bg-[#190F12] p-2 sm:p-3"
          >
            {/* Delicate Corner Ticks */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1.5 left-1.5 z-20 size-3 border-t border-l border-[#C3A272]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-1.5 bottom-1.5 z-20 size-3 border-r border-b border-[#C3A272]"
            />

            <div className="relative size-full overflow-hidden bg-[#190F12]">
              <AnimatePresence mode="wait" initial={false}>
                {activeDish.image ? (
                  <motion.div
                    key={activeDish.id}
                    initial={{ clipPath: 'inset(0 100% 0 0)', scale: 1.05 }}
                    animate={{ clipPath: 'inset(0 0% 0 0)', scale: 1 }}
                    exit={{ opacity: 0.2 }}
                    transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={activeDish.image.src}
                      alt={activeDish.image.alt}
                      fill
                      loading="eager"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className={cn(
                        'photo-editorial-grade object-cover',
                        getEditorialCropClass(activeDish.image.src)
                      )}
                    />
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#190F12]/90 via-[#190F12]/15 to-transparent"
              />

              <div className="absolute right-4 bottom-4 left-4 z-10 flex items-end justify-between gap-4">
                <div className="text-[#F3E9D8]">
                  <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#C3A272] uppercase">
                    Plate 0{selectedIndex + 1} ·{' '}
                    {categoryNamesById[activeDish.categoryId] ?? 'Signature'}
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-display)] text-2xl leading-tight font-medium sm:text-3xl">
                    {activeDish.name}
                  </p>
                </div>
                <span className="shrink-0 rounded-[var(--radius-sm)] border border-[#C3A272]/40 bg-[#190F12]/88 px-3 py-1.5 font-[family-name:var(--font-mono)] text-sm font-semibold text-[#F3E9D8] tabular-nums">
                  {formatInrFromPaise(activeDish.pricePaise)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sculptural Dish Ledger List */}
        <div
          role="group"
          aria-label="Signature dish selection"
          className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-strong)] lg:col-span-6"
        >
          {dishes.map((dish, index) => {
            const isSelected = index === selectedIndex;
            const catName = categoryNamesById[dish.categoryId] ?? '';
            return (
              <button
                key={dish.id}
                type="button"
                data-testid="dish-stage-item"
                aria-pressed={isSelected}
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  'relative flex w-full cursor-pointer items-start gap-4 px-4 py-5 text-left transition-colors sm:px-5 sm:py-6',
                  isSelected
                    ? 'bg-[var(--bg-elevated)]'
                    : 'bg-transparent opacity-80 hover:bg-[var(--bg-surface)]/55 hover:opacity-100'
                )}
              >
                {isSelected ? (
                  <motion.span
                    layoutId="atelier-active-bar"
                    transition={{
                      duration: 0.28,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="absolute top-0 bottom-0 left-0 w-[3px] bg-[#A34537]"
                  />
                ) : null}

                <span
                  className={cn(
                    'mt-1 shrink-0 font-[family-name:var(--font-mono)] text-xs font-semibold tabular-nums',
                    isSelected ? 'text-[#A34537]' : 'text-[var(--text-muted)]'
                  )}
                >
                  0{index + 1}
                </span>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3
                      className={cn(
                        'font-[family-name:var(--font-display)] text-2xl leading-tight font-medium sm:text-3xl',
                        isSelected ? 'text-[#190F12]' : 'text-[var(--text-primary)]'
                      )}
                    >
                      {dish.name}
                    </h3>
                    <span className="shrink-0 font-[family-name:var(--font-mono)] text-sm font-semibold text-[#190F12] tabular-nums">
                      {formatInrFromPaise(dish.pricePaise)}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {dish.description}
                  </p>

                  <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--accent-gold-ink)] uppercase">
                    {catName} ·{' '}
                    {dish.dietaryTags
                      .map((tag) => DIETARY_TAG_META[tag].label)
                      .join(' · ')}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
