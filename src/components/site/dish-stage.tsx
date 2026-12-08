'use client';

import * as React from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { formatInrFromPaise } from '@/lib/currency';
import type { MenuItem } from '@/modules/menu/types';

export interface DishStageProps {
  dishes: readonly MenuItem[];
  categoryNamesById: Readonly<Record<string, string>>;
}

function getDishCropClass(src: string): string {
  if (src.includes('dish-coastal-catch')) {
    return 'object-[50%_54%] scale-[1.06]';
  }
  if (src.includes('dish-mylari-dosa')) {
    return 'object-[42%_60%] scale-[1.12]';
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
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
      {/* Large Frameless Culinary Showcase */}
      <div className="min-w-0 lg:col-span-7">
        <div
          data-testid="dish-stage-preview"
          className="relative aspect-[5/4] w-full overflow-hidden rounded-[var(--radius-sm)] bg-[#141210]"
        >
          <AnimatePresence mode="wait" initial={false}>
            {activeDish.image ? (
              <motion.div
                key={activeDish.id}
                initial={{ clipPath: 'inset(0 100% 0 0)', scale: 1.06 }}
                animate={{ clipPath: 'inset(0 0% 0 0)', scale: 1 }}
                exit={{ opacity: 0.25 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={activeDish.image.src}
                  alt={activeDish.image.alt}
                  fill
                  loading="eager"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className={cn(
                    'photo-editorial-grade object-cover',
                    getDishCropClass(activeDish.image.src)
                  )}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141210]/85 via-[#141210]/12 to-transparent"
          />

          <div className="absolute right-5 bottom-5 left-5 z-10 flex items-end justify-between gap-4 sm:right-7 sm:bottom-6 sm:left-7">
            <div className="space-y-1 text-[#F8F6F0]">
              <p className="text-xs text-[#D99532]">
                {categoryNamesById[activeDish.categoryId] ?? 'Signature Course'}
              </p>
              <p className="font-[family-name:var(--font-display)] text-2xl leading-tight font-normal sm:text-3xl">
                {activeDish.name}
              </p>
            </div>
            <span className="shrink-0 text-base font-medium text-[#F8F6F0] tabular-nums">
              {formatInrFromPaise(activeDish.pricePaise)}
            </span>
          </div>
        </div>
      </div>

      {/* Compact Plate Selector (Minimalist — full specs live on Digital Menu) */}
      <div className="min-w-0 space-y-6 lg:col-span-5">
        <div
          role="tablist"
          aria-label="Signature courses"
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
                  'min-h-[40px] shrink-0 cursor-pointer rounded-[var(--radius-sm)] px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors',
                  isSelected
                    ? 'bg-[#641F2B] text-[#F8F6F0]'
                    : 'bg-[#EFECE5] text-[#433E38] hover:bg-[#D8D2C7]'
                )}
              >
                {dish.name.split(' ').slice(0, 2).join(' ')}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Signature dish selection"
          className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-strong)]"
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
                  'relative flex w-full cursor-pointer items-start gap-4 py-5 pr-2 pl-4 text-left transition-colors sm:py-6',
                  isSelected
                    ? 'bg-[var(--bg-elevated)]'
                    : 'bg-transparent opacity-78 hover:bg-[var(--bg-surface)]/70 hover:opacity-100'
                )}
              >
                {isSelected ? (
                  <motion.span
                    layoutId="atelier-active-bar"
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute top-0 bottom-0 left-0 w-[3px] bg-[#641F2B]"
                  />
                ) : null}

                <span
                  className={cn(
                    'mt-1 shrink-0 text-xs font-medium tabular-nums',
                    isSelected ? 'text-[#641F2B]' : 'text-[var(--text-muted)]'
                  )}
                >
                  0{index + 1}
                </span>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3
                      className={cn(
                        'font-[family-name:var(--font-display)] text-2xl leading-tight font-normal',
                        isSelected ? 'text-[#141210]' : 'text-[var(--text-primary)]'
                      )}
                    >
                      {dish.name}
                    </h3>
                    <span className="shrink-0 text-sm font-medium text-[#141210] tabular-nums">
                      {formatInrFromPaise(dish.pricePaise)}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">{catName}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
