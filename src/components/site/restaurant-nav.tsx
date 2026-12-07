'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Menu as MenuIcon } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { BrandMark } from '@/components/site/brand-mark';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/cn';

export interface RestaurantNavLink {
  key: string;
  label: string;
  href?: string;
}

export interface RestaurantNavProps {
  brandName: string;
  locationLabel?: string;
  homeHref?: string;
  links: readonly RestaurantNavLink[];
  activeKey?: string;
  onSelectLink?: (key: string) => void;
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
  sticky?: boolean;
  className?: string;
}

export function RestaurantNav({
  brandName,
  locationLabel = 'Bengaluru',
  homeHref = '/',
  links,
  activeKey,
  onSelectLink,
  ctaLabel = 'Reserve a Table',
  ctaHref,
  onCtaClick,
  sticky = true,
  className,
}: RestaurantNavProps) {
  const [open, setOpen] = React.useState(false);
  const reduced = useReducedMotion();

  const renderDesktopLinks = () => (
    <nav
      aria-label="Restaurant primary navigation"
      className="hidden items-center gap-7 md:flex"
    >
      {links.map((link) => {
        const isActive = link.key === activeKey;
        const inner = (
          <>
            <span>{link.label}</span>
            {isActive ? (
              <motion.span
                layoutId="restaurant-nav-underline"
                transition={{ duration: reduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 -bottom-1 left-0 h-[1.5px] bg-[var(--accent-primary)]"
              />
            ) : null}
          </>
        );

        return link.href ? (
          <Link
            key={link.key}
            href={link.href}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelectLink?.(link.key)}
            className={cn(
              'relative py-1 text-xs font-medium tracking-[0.06em] uppercase transition-colors',
              isActive
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            )}
          >
            {inner}
          </Link>
        ) : (
          <button
            key={link.key}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelectLink?.(link.key)}
            className={cn(
              'relative cursor-pointer py-1 text-xs font-medium tracking-[0.06em] uppercase transition-colors',
              isActive
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            )}
          >
            {inner}
          </button>
        );
      })}
    </nav>
  );

  return (
    <header
      className={cn(
        'z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm',
        sticky && 'sticky top-0',
        className
      )}
    >
      <div className="mx-auto flex max-w-[var(--container-editorial)] items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
        <Link href={homeHref} aria-label={`${brandName} home`}>
          <BrandMark name={brandName} subtitle={locationLabel} />
        </Link>

        {renderDesktopLinks()}

        <div className="flex items-center gap-2.5">
          {ctaHref ? (
            <Link
              href={ctaHref}
              className="hidden items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-secondary)] bg-[var(--accent-secondary)] px-4 py-2 text-xs font-medium tracking-[0.06em] text-[var(--accent-secondary-foreground)] uppercase transition-colors hover:bg-[var(--accent-primary)] hover:border-[var(--accent-primary)] sm:inline-flex"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={onCtaClick}
              className="hidden cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-secondary)] bg-[var(--accent-secondary)] px-4 py-2 text-xs font-medium tracking-[0.06em] text-[var(--accent-secondary-foreground)] uppercase transition-colors hover:bg-[var(--accent-primary)] hover:border-[var(--accent-primary)] sm:inline-flex"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open restaurant navigation"
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-xs font-medium tracking-wider text-[var(--text-primary)] uppercase md:hidden"
              >
                <MenuIcon className="size-4" aria-hidden="true" />
                <span>Index</span>
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex flex-col justify-between bg-[var(--bg-canvas)] p-6"
            >
              <div>
                <SheetHeader className="border-b border-[var(--border-hairline)] pb-4 text-left">
                  <SheetTitle className="font-[family-name:var(--font-display)] text-3xl font-normal">
                    {brandName}
                  </SheetTitle>
                  <SheetDescription>{locationLabel}</SheetDescription>
                </SheetHeader>

                <nav
                  aria-label="Mobile restaurant navigation"
                  className="mt-6 flex flex-col divide-y divide-[var(--border-hairline)]"
                >
                  {links.map((link, idx) =>
                    link.href ? (
                      <Link
                        key={link.key}
                        href={link.href}
                        aria-current={link.key === activeKey ? 'page' : undefined}
                        onClick={() => {
                          setOpen(false);
                          onSelectLink?.(link.key);
                        }}
                        className={cn(
                          'flex items-baseline gap-4 py-3.5 font-[family-name:var(--font-display)] text-3xl font-normal transition-colors',
                          link.key === activeKey
                            ? 'text-[var(--accent-primary)]'
                            : 'text-[var(--text-primary)] hover:text-[var(--accent-primary)]'
                        )}
                      >
                        <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                          0{idx + 1}
                        </span>
                        <span>{link.label}</span>
                      </Link>
                    ) : (
                      <button
                        key={link.key}
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          onSelectLink?.(link.key);
                        }}
                        className="flex cursor-pointer items-baseline gap-4 py-3.5 text-left font-[family-name:var(--font-display)] text-3xl font-normal text-[var(--text-primary)]"
                      >
                        <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                          0{idx + 1}
                        </span>
                        <span>{link.label}</span>
                      </button>
                    )
                  )}
                </nav>
              </div>

              <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
                {ctaHref ? (
                  <Link
                    href={ctaHref}
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] px-4 py-3 text-xs font-medium tracking-[0.08em] text-[var(--accent-foreground)] uppercase"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                ) : null}
                <p className="text-[11px] text-[var(--text-muted)]">
                  Fictional hospitality showcase powered by BizFlow.
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
