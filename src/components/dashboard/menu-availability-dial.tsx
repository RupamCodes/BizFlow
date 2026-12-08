'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { AnimatedNumber } from '@/components/motion/kinetic-primitives';
import { useMenuDemoState } from '@/components/dashboard/menu-demo-state-provider';

export function MenuAvailabilityDial() {
  const { menuSummary, isModified } = useMenuDemoState();
  const ratio = menuSummary.totalItems
    ? menuSummary.availableItems / menuSummary.totalItems
    : 0;
  const percent = Math.round(ratio * 100);

  return (
    <section
      aria-labelledby="kitchen-readiness-heading"
      className="flex flex-col justify-between rounded-[var(--radius-lg)] border border-[#1B4332] bg-[#162D23] p-6 text-[#F7F3EB] shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#8ED5AD] uppercase">
            Live Catalog Health {isModified ? '· Session Edited' : ''}
          </p>
          <h2
            id="kitchen-readiness-heading"
            className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[#F7F3EB]"
          >
            Kitchen Readiness
          </h2>
        </div>
        <Link
          href="/dashboard/menu"
          className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-white/18 px-2.5 py-1 text-xs font-medium text-[#F7F3EB] transition-colors hover:bg-white/10"
        >
          <span>Catalog</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Crisp centered SVG gauge — fixed 180px so it never clips across viewports */}
      <div className="my-6 flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
        <div className="relative size-44 shrink-0">
          <svg viewBox="0 0 200 200" className="size-full" aria-hidden="true">
            <circle
              cx="100"
              cy="100"
              r="82"
              fill="none"
              stroke="rgba(247,243,235,0.16)"
              strokeWidth="12"
            />
            <circle
              cx="100"
              cy="100"
              r="82"
              fill="none"
              stroke="#72C496"
              strokeWidth="12"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray={`${ratio * 100} 100`}
              transform="rotate(-90 100 100)"
              className="transition-[stroke-dasharray] duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <strong className="font-[family-name:var(--font-display)] text-5xl leading-none font-bold tracking-tight">
              <AnimatedNumber value={menuSummary.availableItems} />
            </strong>
            <span className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#BFC7BD]">
              of {menuSummary.totalItems} active
            </span>
          </div>
        </div>

        <div className="grid w-full flex-1 grid-cols-2 gap-3 sm:grid-cols-1">
          <div className="rounded-[var(--radius-md)] border border-white/12 bg-white/6 px-3.5 py-2.5">
            <p className="font-[family-name:var(--font-mono)] text-[10px] text-[#BFC7BD] uppercase">
              Readiness Ratio
            </p>
            <p className="mt-0.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#8ED5AD] tabular-nums">
              {percent}%
            </p>
          </div>
          <div className="rounded-[var(--radius-md)] border border-white/12 bg-white/6 px-3.5 py-2.5">
            <p className="font-[family-name:var(--font-mono)] text-[10px] text-[#BFC7BD] uppercase">
              86’d / Unavailable
            </p>
            <p className="mt-0.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#EC7E5A] tabular-nums">
              <AnimatedNumber value={menuSummary.unavailableItems} />
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/14 pt-3.5 font-[family-name:var(--font-mono)] text-[11px] text-[#BFC7BD]">
        <span>
          {menuSummary.visibleCategoriesCount}/{menuSummary.totalCategoriesCount} sections
          visible
        </span>
        <span>{menuSummary.featuredItemsCount} homepage signatures</span>
      </div>
    </section>
  );
}
