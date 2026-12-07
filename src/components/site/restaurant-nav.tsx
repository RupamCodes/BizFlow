'use client';

import * as React from 'react';
import Link from 'next/link';
import { Menu as MenuIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import { BrandMark } from '@/components/site/brand-mark';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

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

function isRouteHref(href: string): boolean {
  return href.startsWith('/');
}

export function RestaurantNav({
  brandName,
  locationLabel = 'Bengaluru',
  homeHref,
  links,
  activeKey,
  onSelectLink,
  ctaLabel = 'Reserve a Table',
  ctaHref,
  onCtaClick,
  sticky = false,
  className,
}: RestaurantNavProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const resolvedHomeHref = homeHref ?? links[0]?.href;

  return (
    <header
      className={cn(
        'restaurant-nav w-full border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/92 backdrop-blur-md',
        sticky && 'sticky top-0 z-30',
        className
      )}
    >
      <div className="mx-auto flex h-16 max-w-[var(--container-editorial)] items-center justify-between gap-4 px-5 sm:px-8">
        {resolvedHomeHref ? (
          isRouteHref(resolvedHomeHref) ? (
            <Link
              href={resolvedHomeHref}
              className="rounded-[var(--radius-sm)] focus-visible:outline-offset-4"
              aria-label={`${brandName} — Home`}
            >
              <BrandMark name={brandName} subtitle={locationLabel} />
            </Link>
          ) : (
            <a
              href={resolvedHomeHref}
              className="rounded-[var(--radius-sm)] focus-visible:outline-offset-4"
              aria-label={`${brandName} — Return to top`}
            >
              <BrandMark name={brandName} subtitle={locationLabel} />
            </a>
          )
        ) : (
          <BrandMark name={brandName} subtitle={locationLabel} />
        )}

        {/* Desktop Links */}
        <nav
          aria-label="Restaurant primary navigation"
          className="hidden items-center gap-5 md:flex lg:gap-7"
        >
          {links.map((link) => {
            const isActive = link.key === activeKey;
            const classes = cn(
              'relative cursor-pointer border-b pb-0.5 text-sm whitespace-nowrap transition-[color,border-color,letter-spacing] duration-[var(--motion-ui)] ease-[var(--ease-out-expo)] hover:tracking-[0.02em]',
              isActive
                ? 'border-[var(--accent-primary)] font-medium text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            );

            if (link.href) {
              if (isRouteHref(link.href)) {
                return (
                  <Link
                    key={link.key}
                    href={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onSelectLink?.(link.key)}
                    className={classes}
                  >
                    {link.label}
                  </Link>
                );
              }
              return (
                <a
                  key={link.key}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelectLink?.(link.key)}
                  className={classes}
                >
                  {link.label}
                </a>
              );
            }

            return (
              <button
                key={link.key}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectLink?.(link.key)}
                className={classes}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {ctaHref ? (
            <Button asChild variant="primary" size="md" className="hidden sm:inline-flex">
              {isRouteHref(ctaHref) ? (
                <Link href={ctaHref}>{ctaLabel}</Link>
              ) : (
                <a href={ctaHref}>{ctaLabel}</a>
              )}
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={onCtaClick}
              className="hidden sm:inline-flex"
            >
              {ctaLabel}
            </Button>
          )}

          {/* Mobile Drawer Trigger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label="Open restaurant navigation"
                className="min-h-[var(--control-touch)] min-w-[var(--control-touch)] md:hidden"
              >
                <MenuIcon />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle className="font-[family-name:var(--font-display)] text-2xl font-normal">
                  {brandName}
                </SheetTitle>
                <SheetDescription>{locationLabel}</SheetDescription>
              </SheetHeader>
              <nav
                aria-label="Mobile restaurant navigation"
                className="mt-6 flex flex-col gap-1"
              >
                {links.map((link) => {
                  const isActive = link.key === activeKey;
                  const mobileClasses = cn(
                    'flex min-h-[var(--control-touch)] cursor-pointer items-center justify-between border-b border-[var(--border-hairline)] px-1 text-left text-base transition-colors',
                    isActive
                      ? 'font-medium text-[var(--accent-primary)]'
                      : 'text-[var(--text-primary)] hover:text-[var(--accent-primary)]'
                  );

                  if (link.href) {
                    if (isRouteHref(link.href)) {
                      return (
                        <Link
                          key={link.key}
                          href={link.href}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={() => {
                            onSelectLink?.(link.key);
                            setMobileOpen(false);
                          }}
                          className={mobileClasses}
                        >
                          <span>{link.label}</span>
                        </Link>
                      );
                    }
                    return (
                      <a
                        key={link.key}
                        href={link.href}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => {
                          onSelectLink?.(link.key);
                          setMobileOpen(false);
                        }}
                        className={mobileClasses}
                      >
                        <span>{link.label}</span>
                      </a>
                    );
                  }

                  return (
                    <button
                      key={link.key}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => {
                        onSelectLink?.(link.key);
                        setMobileOpen(false);
                      }}
                      className={mobileClasses}
                    >
                      <span>{link.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="mt-6">
                {ctaHref ? (
                  <Button
                    asChild
                    variant="primary"
                    size="lg"
                    className="min-h-[var(--control-touch)] w-full"
                  >
                    {isRouteHref(ctaHref) ? (
                      <Link href={ctaHref} onClick={() => setMobileOpen(false)}>
                        {ctaLabel}
                      </Link>
                    ) : (
                      <a href={ctaHref} onClick={() => setMobileOpen(false)}>
                        {ctaLabel}
                      </a>
                    )}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    className="min-h-[var(--control-touch)] w-full"
                    onClick={() => {
                      onCtaClick?.();
                      setMobileOpen(false);
                    }}
                  >
                    {ctaLabel}
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
