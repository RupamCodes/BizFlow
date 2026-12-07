'use client';

import * as React from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/cn';
import { formatInrFromPaise } from '@/lib/currency';
import { DIETARY_TAG_META, type MenuItem } from '@/modules/menu/types';

export interface DishStageProps {
  dishes: readonly MenuItem[];
  categoryNamesById: Readonly<Record<string, string>>;
}

export function DishStage({ dishes, categoryNamesById }: DishStageProps) {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const reduced = useReducedMotion();
  const activeDish = dishes[selectedIndex];

  if (!activeDish) {
    return null;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
      {/* Left Interactive Photographic Stage */}
      <div className="lg:col-span-6">
        <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[#161D19]">
          <AnimatePresence mode="wait">
            {activeDish.image ? (
              <motion.div
                key={activeDish.id}
                initial={reduced ? false : { clipPath: 'inset(0 100% 0 0)', scale: 1.04 }}
                animate={{ clipPath: 'inset(0 0% 0 0)', scale: 1 }}
                exit={reduced ? undefined : { opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={activeDish.image.src}
                  alt={activeDish.image.alt}
                  fill
                  loading="eager"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 to-transparent"
          />

          <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3">
            <div className="text-[#F7F3EB]">
              <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#EC7E5A] uppercase">
                {categoryNamesById[activeDish.categoryId] ?? 'Signature Plate'}
              </p>
              <p className="font-[family-name:var(--font-display)] text-2xl font-medium">
                {activeDish.name}
              </p>
            </div>
            <span className="shrink-0 rounded-[var(--radius-sm)] bg-[#F7F3EB] px-3 py-1.5 font-[family-name:var(--font-mono)] text-sm font-semibold text-[#171917] tabular-nums">
              {formatInrFromPaise(activeDish.pricePaise)}
            </span>
          </div>
        </div>
      </div>

      {/* Right Typographic Dish Ledger List */}
      <div
        role="group"
        aria-label="Signature dish selection"
        className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] lg:col-span-6"
      >
        {dishes.map((dish, index) => {
          const isSelected = index === selectedIndex;
          const catName = categoryNamesById[dish.categoryId] ?? '';
          return (
            <button
              key={dish.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedIndex(index)}
              className={cn(
                'flex w-full cursor-pointer items-start gap-4 px-2 py-5 text-left transition-colors',
                isSelected ? 'bg-[var(--bg-elevated)]/65' : 'opacity-75 hover:opacity-100'
              )}
            >
              <span className="pt-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-primary)]">
                0{index + 1}
              </span>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-[family-name:var(--font-display)] text-2xl leading-tight font-medium text-[var(--text-primary)] sm:text-3xl">
                    {dish.name}
                  </h3>
                  <span className="shrink-0 font-[family-name:var(--font-mono)] text-sm font-medium text-[var(--text-primary)] tabular-nums">
                    {formatInrFromPaise(dish.pricePaise)}
                  </span>
                </div>

                {isSelected ? (
                  <motion.div
                    initial={reduced ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-1.5"
                  >
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {dish.description}
                    </p>
                    <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.1em] text-[var(--text-muted)] uppercase">
                      {catName} ·{' '}
                      {dish.dietaryTags.map((t) => DIETARY_TAG_META[t].label).join(' · ')}
                    </p>
                  </motion.div>
                ) : (
                  <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
                    {catName}
                  </p>
                )}
              </div>
              <span
                aria-hidden="true"
                className="pt-1 font-[family-name:var(--font-mono)] text-base text-[var(--text-muted)]"
              >
                {isSelected ? '−' : '+'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
