'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, QrCode, RotateCcw } from 'lucide-react';
import { useMenuDemoState } from '@/components/dashboard/menu-demo-state-provider';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MetricDisplay } from '@/components/ui/metric';
import { Surface } from '@/components/ui/surface';

export function OverviewMenuDemoNotice() {
  const { isModified, resetCatalog, menuSummary } = useMenuDemoState();

  if (!isModified) {
    return null;
  }

  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--accent-primary)]/30 bg-[var(--accent-subtle)]/55 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0 space-y-0.5 text-xs">
        <p className="font-medium text-[var(--text-primary)]">
          Session menu edits active in this workspace ({menuSummary.totalItems} total{' '}
          {menuSummary.totalItems === 1 ? 'dish' : 'dishes'} ·{' '}
          {menuSummary.availableItems} available)
        </p>
        <p className="text-[var(--text-secondary)]">
          Overview counts reflect your in-memory Menu Manager edits for this browser
          session. Public{' '}
          <code className="font-[family-name:var(--font-mono)]">
            /s/saffron-and-salt/menu
          </code>{' '}
          remains on its canonical catalog snapshot until backend persistence is added in
          Phase 05.
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/menu">Open Menu Manager</Link>
        </Button>
        <Button variant="secondary" size="sm" onClick={resetCatalog}>
          <RotateCcw aria-hidden="true" />
          <span>Reset Catalog</span>
        </Button>
      </div>
    </div>
  );
}

export function OverviewMenuKpiCards() {
  const { menuSummary, isModified } = useMenuDemoState();

  return (
    <>
      <MetricDisplay
        label="Total Menu Items"
        value={menuSummary.totalItems}
        caption={`${menuSummary.visibleCategoriesCount} visible of ${menuSummary.totalCategoriesCount} categories${isModified ? ' · edited' : ''}`}
      />
      <MetricDisplay
        label="Available Dishes"
        value={menuSummary.availableItems}
        caption={`${menuSummary.unavailableItems} unavailable · ${menuSummary.featuredItemsCount} featured`}
      />
    </>
  );
}

export function OverviewMenuAvailabilitySection() {
  const { menuSummary, isModified, resetCatalog } = useMenuDemoState();

  return (
    <section
      aria-labelledby="overview-menu-heading"
      className="min-w-0 space-y-3 xl:col-span-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="overview-menu-heading"
              className="text-base font-semibold tracking-tight text-[var(--text-primary)]"
            >
              Menu Availability Summary
            </h2>
            {isModified ? (
              <StatusBadge variant="info">Edited in session</StatusBadge>
            ) : null}
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            {isModified
              ? 'Live session catalog counts'
              : 'Live counts from canonical catalog'}{' '}
            ({menuSummary.featuredItemsCount} featured{' '}
            {menuSummary.featuredItemsCount === 1 ? 'dish' : 'dishes'}).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {isModified ? (
            <button
              type="button"
              onClick={resetCatalog}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              <RotateCcw aria-hidden="true" className="size-3" />
              <span>Reset</span>
            </button>
          ) : null}
          <Link
            href="/dashboard/menu"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] transition-colors hover:text-[var(--accent-primary-hover)]"
          >
            <span>Manage menu</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </div>

      <Surface padding="md" className="space-y-4">
        <div className="space-y-3">
          {menuSummary.categoryBreakdown.map((category) => {
            const ratioPercent =
              category.totalCount > 0
                ? Math.round((category.availableCount / category.totalCount) * 100)
                : 0;
            return (
              <div key={category.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="flex min-w-0 items-center gap-1.5 font-medium text-[var(--text-primary)]">
                    <span className="truncate">{category.name}</span>
                    {!category.isVisible ? (
                      <span className="shrink-0 font-[family-name:var(--font-mono)] text-[10px] font-normal text-[var(--text-muted)]">
                        (Hidden)
                      </span>
                    ) : null}
                  </span>
                  <span className="shrink-0 font-[family-name:var(--font-mono)] text-[var(--text-secondary)] tabular-nums">
                    {category.availableCount}/{category.totalCount} available
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]"
                >
                  <div
                    className="h-full bg-[var(--accent-primary)] transition-[width] duration-200"
                    style={{ width: `${ratioPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {menuSummary.unavailableItemNames.length > 0 ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2.5 text-xs text-[var(--text-secondary)]">
            <p className="font-medium text-[var(--text-primary)]">
              Unavailable items ({menuSummary.unavailableItems})
            </p>
            <p className="mt-0.5 leading-relaxed">
              {menuSummary.unavailableItemNames.join(' · ')}
            </p>
          </div>
        ) : (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2.5 text-xs text-[var(--text-secondary)]">
            All {menuSummary.totalItems} catalog dishes are currently marked available.
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
          <Link
            href="/dashboard/menu/categories"
            className="font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            Edit categories ({menuSummary.totalCategoriesCount})
          </Link>
          <Link
            href="/dashboard/menu/qr"
            className="inline-flex items-center gap-1.5 font-medium text-[var(--accent-primary)] transition-colors hover:text-[var(--accent-primary-hover)]"
          >
            <QrCode aria-hidden="true" className="size-3.5" />
            <span>Menu QR Signage</span>
          </Link>
        </div>
      </Surface>
    </section>
  );
}
