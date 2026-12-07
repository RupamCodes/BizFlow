'use client';

import * as React from 'react';
import { Menu as MenuIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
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
}

export interface RestaurantNavProps {
  brandName: string;
  locationLabel?: string;
  links: readonly RestaurantNavLink[];
  activeKey?: string;
  onSelectLink?: (key: string) => void;
  ctaLabel?: string;
  onCtaClick?: () => void;
  className?: string;
}

export function RestaurantNav({
  brandName,
  locationLabel = 'Bengaluru',
  links,
  activeKey,
  onSelectLink,
  ctaLabel = 'Reserve a Table',
  onCtaClick,
  className,
}: RestaurantNavProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header
      className={cn(
        'w-full border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]',
        className
      )}
    >
      <div className="mx-auto flex h-16 max-w-[var(--container-editorial)] items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex items-baseline gap-3">
          <span className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-[var(--text-primary)]">
            {brandName}
          </span>
          <span className="hidden text-xs tracking-[var(--tracking-wider)] text-[var(--text-muted)] uppercase sm:inline">
            {locationLabel}
          </span>
        </div>

        {/* Desktop Links */}
        <nav
          aria-label="Restaurant primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {links.map((link) => {
            const isActive = link.key === activeKey;
            return (
              <button
                key={link.key}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectLink?.(link.key)}
                className={cn(
                  'cursor-pointer border-b pb-0.5 text-sm transition-colors duration-[var(--duration-fast)]',
                  isActive
                    ? 'border-[var(--accent-primary)] font-medium text-[var(--text-primary)]'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="md"
            onClick={onCtaClick}
            className="hidden sm:inline-flex"
          >
            {ctaLabel}
          </Button>

          {/* Mobile Drawer Trigger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label="Open restaurant menu navigation"
                className="md:hidden"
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
                  return (
                    <button
                      key={link.key}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => {
                        onSelectLink?.(link.key);
                        setMobileOpen(false);
                      }}
                      className={cn(
                        'flex min-h-[var(--control-touch)] cursor-pointer items-center justify-between border-b border-[var(--border-hairline)] px-1 text-left text-base transition-colors',
                        isActive
                          ? 'font-medium text-[var(--accent-primary)]'
                          : 'text-[var(--text-primary)] hover:text-[var(--accent-primary)]'
                      )}
                    >
                      <span>{link.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="mt-6">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    onCtaClick?.();
                    setMobileOpen(false);
                  }}
                >
                  {ctaLabel}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
