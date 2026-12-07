'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ArrowRight, ArrowUpRight, Menu as MenuIcon, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BrandMark } from '@/components/site/brand-mark';
import { useThemeScope } from '@/components/ui/theme-scope';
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

const DEFAULT_NAV_PREVIEW = {
  src: '/images/tenants/saffron-and-salt/experience-courtyard.jpg',
  caption: 'Courtyard Dining Room · Dusk Service',
  aspectNote: 'CHAPTER I · ARRIVAL',
};

const PREVIEW_MEDIA_BY_KEY: Record<
  string,
  { src: string; caption: string; aspectNote: string }
> = {
  home: DEFAULT_NAV_PREVIEW,
  menu: {
    src: '/images/tenants/saffron-and-salt/story-spice-mortar.jpg',
    caption: 'Stone-Ground Spices & Seasonal Plates',
    aspectNote: 'CHAPTER II · LEDGER',
  },
  reservations: {
    src: '/images/tenants/saffron-and-salt/coffee-pour.jpg',
    caption: 'Evening Seatings & Coffee Counter',
    aspectNote: 'CHAPTER III · TABLE',
  },
  gallery: {
    src: '/images/tenants/saffron-and-salt/filter-kaapi.jpg',
    caption: 'Ten-Frame Monograph Archive',
    aspectNote: 'CHAPTER IV · ARCHIVE',
  },
  contact: {
    src: '/images/tenants/saffron-and-salt/saffron-kulhad.jpg',
    caption: 'Private Courtyard Gatherings & Host Desk',
    aspectNote: 'CHAPTER V · ENQUIRIES',
  },
  credits: {
    src: '/images/tenants/saffron-and-salt/craft-chillies.jpg',
    caption: 'Open Creative Commons Attribution',
    aspectNote: 'CHAPTER VI · CREDITS',
  },
};

export function RestaurantNav({
  brandName,
  locationLabel = 'Indiranagar Showcase',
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
  const [hoveredKey, setHoveredKey] = React.useState<string | null>(null);
  const reduced = useReducedMotion();
  const { theme, mode, scopeClassName, scopeStyle } = useThemeScope();

  const slugMatch = homeHref.match(/^\/s\/([^/?#]+)/);
  const creditsHref = slugMatch ? `/s/${slugMatch[1]}/credits` : '#credits';
  const overlayLinks: readonly (RestaurantNavLink & { eyebrow: string })[] = [
    ...links.map((item) => ({
      ...item,
      eyebrow: PREVIEW_MEDIA_BY_KEY[item.key]?.aspectNote ?? 'JOURNAL',
    })),
    ...(slugMatch
      ? [
          {
            key: 'credits',
            label: 'Attribution Credits',
            href: creditsHref,
            eyebrow: 'CHAPTER VI · ARCHIVE',
          },
        ]
      : []),
  ];

  const activePreview =
    PREVIEW_MEDIA_BY_KEY[hoveredKey ?? activeKey ?? 'home'] ?? DEFAULT_NAV_PREVIEW;

  const renderDesktopLinks = () => (
    <nav
      aria-label="Restaurant primary navigation"
      className="hidden items-center gap-3.5 lg:flex xl:gap-7"
    >
      {links.map((link, idx) => {
        const isActive = link.key === activeKey;
        const inner = (
          <span className="inline-flex items-baseline gap-1.5">
            <span className="font-[family-name:var(--font-mono)] text-[9.5px] text-[#C3A272]">
              0{idx + 1}
            </span>
            <span>{link.label}</span>
            {isActive ? (
              <motion.span
                layoutId="saffron-nav-underline"
                transition={{ duration: reduced ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 -bottom-1.5 left-0 h-[1.5px] bg-[#C3A272]"
              />
            ) : null}
          </span>
        );

        return link.href ? (
          <Link
            key={link.key}
            href={link.href}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelectLink?.(link.key)}
            className={cn(
              'relative py-1 text-[10.5px] font-medium tracking-[0.09em] whitespace-nowrap uppercase transition-colors xl:text-[11px] xl:tracking-[0.14em]',
              isActive ? 'text-[#F3E9D8]' : 'text-[#D5C4B1] hover:text-[#F3E9D8]'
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
              'relative cursor-pointer py-1 text-[10.5px] font-medium tracking-[0.09em] whitespace-nowrap uppercase transition-colors xl:text-[11px] xl:tracking-[0.14em]',
              isActive ? 'text-[#F3E9D8]' : 'text-[#D5C4B1] hover:text-[#F3E9D8]'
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
        'z-40 border-b border-[#C3A272]/20 bg-[#190F12]/94 text-[#F3E9D8] backdrop-blur-md',
        sticky && 'sticky top-0',
        className
      )}
    >
      <div className="mx-auto flex max-w-[var(--container-editorial)] items-center justify-between gap-3 px-4 py-3 sm:px-6 xl:gap-4 xl:px-8">
        <Link href={homeHref} aria-label={`${brandName} home`}>
          <BrandMark inverted name={brandName} subtitle={locationLabel} />
        </Link>

        {renderDesktopLinks()}

        <div className="flex items-center gap-2.5">
          {ctaHref ? (
            <Link
              href={ctaHref}
              className="hidden min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[#A34537] bg-[#A34537] px-3.5 py-2 text-[11px] font-medium tracking-[0.12em] whitespace-nowrap text-[#FBF6EE] uppercase transition-colors hover:border-[#C3A272] hover:bg-[#873529] sm:inline-flex"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={onCtaClick}
              className="hidden min-h-[38px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[#A34537] bg-[#A34537] px-3.5 py-2 text-[11px] font-medium tracking-[0.12em] whitespace-nowrap text-[#FBF6EE] uppercase transition-colors hover:border-[#C3A272] hover:bg-[#873529] sm:inline-flex"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          )}

          <DialogPrimitive.Root
            open={open}
            onOpenChange={(nextOpen) => {
              setOpen(nextOpen);
              if (!nextOpen) setHoveredKey(null);
            }}
          >
            <DialogPrimitive.Trigger asChild>
              <button
                type="button"
                data-testid="restaurant-nav-trigger"
                aria-label="Open navigation index"
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[#C3A272]/40 bg-[#481923]/65 px-3 text-[11px] font-medium tracking-[0.14em] whitespace-nowrap text-[#F3E9D8] uppercase transition-colors hover:border-[#C3A272] hover:bg-[#481923]"
              >
                <MenuIcon className="size-3.5 text-[#C3A272]" aria-hidden="true" />
                <span>Index</span>
              </button>
            </DialogPrimitive.Trigger>

            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay
                data-theme={theme}
                data-mode={theme === 'dashboard' ? mode : undefined}
                data-overlay="true"
                className="fixed inset-0 z-50 bg-[#190F12]/80 backdrop-blur-xs"
              />
              <DialogPrimitive.Content
                data-theme={theme}
                data-mode={theme === 'dashboard' ? mode : undefined}
                data-testid="restaurant-nav-overlay"
                aria-describedby="nav-overlay-desc"
                style={scopeStyle}
                className={cn(
                  'fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-gradient-to-br from-[#481923] via-[#2B0F16] to-[#190F12] text-[#F3E9D8] focus:outline-none',
                  scopeClassName
                )}
              >
                <motion.div
                  initial={
                    reduced ? false : { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.9 }
                  }
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
                  transition={{ duration: reduced ? 0 : 0.48, ease: [0.16, 1, 0.3, 1] }}
                  className="mx-auto flex min-h-full w-full max-w-[var(--container-editorial)] flex-col justify-between px-4 py-6 sm:px-8 sm:py-8"
                >
                  {/* Overlay Top Header */}
                  <div className="flex items-center justify-between gap-4 border-b border-[#C3A272]/25 pb-5">
                    <div>
                      <DialogPrimitive.Title asChild>
                        <div>
                          <BrandMark
                            inverted
                            name={brandName}
                            subtitle="Slow Dining & Coffee Counter"
                          />
                        </div>
                      </DialogPrimitive.Title>
                      <DialogPrimitive.Description
                        id="nav-overlay-desc"
                        className="sr-only"
                      >
                        Navigate across Saffron and Salt dining journal pages.
                      </DialogPrimitive.Description>
                    </div>

                    <DialogPrimitive.Close
                      aria-label="Close navigation index"
                      className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-[#C3A272]/50 bg-[#190F12]/50 text-[#F3E9D8] transition-colors hover:border-[#F3E9D8] hover:bg-[#A34537]"
                    >
                      <X className="size-4.5" aria-hidden="true" />
                    </DialogPrimitive.Close>
                  </div>

                  {/* Overlay Split Navigation & Contextual Frame */}
                  <div className="my-8 grid gap-10 lg:grid-cols-12 lg:items-center">
                    <nav
                      aria-label="Full screen restaurant navigation"
                      className="divide-y divide-[#C3A272]/18 border-y border-[#C3A272]/18 lg:col-span-7"
                    >
                      {overlayLinks.map((item, idx) => {
                        const isActive = item.key === activeKey;
                        const contentNode = (
                          <motion.div
                            initial={reduced ? false : { opacity: 0, x: -16 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: reduced ? 0 : 0.38,
                              delay: reduced ? 0 : 0.08 + idx * 0.045,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="group flex items-baseline justify-between gap-4 py-3.5 sm:py-4.5"
                          >
                            <div className="flex items-baseline gap-4 sm:gap-6">
                              <span className="font-[family-name:var(--font-mono)] text-xs text-[#C3A272] tabular-nums">
                                0{idx + 1}
                              </span>
                              <span
                                className={cn(
                                  'font-[family-name:var(--font-display)] text-3xl leading-[1.04] font-normal tracking-[-0.02em] transition-all duration-200 sm:text-4xl sm:whitespace-nowrap xl:text-[2.75rem]',
                                  isActive
                                    ? 'text-[#C3A272] italic'
                                    : 'text-[#F3E9D8] group-hover:translate-x-2 group-hover:italic'
                                )}
                              >
                                {item.label}
                              </span>
                            </div>

                            <div className="flex shrink-0 items-center gap-3">
                              <span className="hidden font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] whitespace-nowrap text-[#D5C4B1]/75 uppercase sm:inline">
                                {item.eyebrow}
                              </span>
                              <ArrowUpRight
                                className="size-4 text-[#C3A272] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                aria-hidden="true"
                              />
                            </div>
                          </motion.div>
                        );

                        return item.href ? (
                          <Link
                            key={item.key}
                            href={item.href}
                            aria-current={isActive ? 'page' : undefined}
                            onMouseEnter={() => setHoveredKey(item.key)}
                            onFocus={() => setHoveredKey(item.key)}
                            onClick={() => {
                              setOpen(false);
                              onSelectLink?.(item.key);
                            }}
                            className="block focus-visible:outline-offset-[-2px]"
                          >
                            {contentNode}
                          </Link>
                        ) : (
                          <button
                            key={item.key}
                            type="button"
                            onMouseEnter={() => setHoveredKey(item.key)}
                            onClick={() => {
                              setOpen(false);
                              onSelectLink?.(item.key);
                            }}
                            className="block w-full cursor-pointer text-left"
                          >
                            {contentNode}
                          </button>
                        );
                      })}
                    </nav>

                    {/* Right Contextual Editorial Frame (Desktop lg+) */}
                    <motion.div
                      initial={reduced ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reduced ? 0 : 0.45,
                        delay: reduced ? 0 : 0.22,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="hidden space-y-4 lg:col-span-5 lg:block"
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[#C3A272]/35 bg-[#190F12]">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={activePreview.src}
                            initial={reduced ? false : { opacity: 0.25, scale: 1.04 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={reduced ? undefined : { opacity: 0.2 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute inset-0"
                          >
                            <Image
                              src={activePreview.src}
                              alt={activePreview.caption}
                              fill
                              loading="eager"
                              sizes="40vw"
                              className="photo-editorial-grade object-cover"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-[#190F12]/80 via-transparent to-[#190F12]/25"
                            />
                          </motion.div>
                        </AnimatePresence>

                        <div className="absolute right-4 bottom-4 left-4 border-t border-[#C3A272]/35 pt-3">
                          <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#C3A272] uppercase">
                            {activePreview.aspectNote}
                          </p>
                          <p className="mt-1 font-[family-name:var(--font-display)] text-lg text-[#F3E9D8]">
                            {activePreview.caption}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Overlay Baseline Footer */}
                  <div className="flex flex-col justify-between gap-4 border-t border-[#C3A272]/25 pt-5 font-[family-name:var(--font-mono)] text-[11px] text-[#D5C4B1] sm:flex-row sm:items-center">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                      <span>
                        TUE – SUN · COFFEE 09:00 AM · DINING 12:00 PM – 11:00 PM IST
                      </span>
                      <span className="text-[#C3A272]">
                        MONDAY CLOSED · SPICE ROASTING
                      </span>
                    </div>
                    {ctaHref ? (
                      <Link
                        href={ctaHref}
                        onClick={() => setOpen(false)}
                        className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[#A34537] bg-[#A34537] px-4 py-2 font-[family-name:var(--font-sans)] text-xs font-medium tracking-[0.12em] text-[#FBF6EE] uppercase transition-colors hover:border-[#C3A272]"
                      >
                        <span>{ctaLabel}</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </motion.div>
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </div>
      </div>
    </header>
  );
}
