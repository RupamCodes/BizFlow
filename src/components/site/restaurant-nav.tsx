'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BrandMark } from '@/components/site/brand-mark';
import { MagneticCta } from '@/components/site/magnetic-button';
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
  activeKey: string;
  ctaLabel?: string;
  ctaHref?: string;
  onSelectLink?: (key: string) => void;
  onCtaClick?: () => void;
  sticky?: boolean;
  overlayHero?: boolean;
  isDemo?: boolean;
  demoNotice?: string;
  className?: string;
}

const DEFAULT_PREVIEW = {
  src: '/images/tenants/saffron-and-salt/hero-pavilion-twilight.jpg',
  alt: 'Evening pavilion threshold at Saffron and Salt',
  caption: 'The twilight pavilion — open timber shutters and stone floor.',
};

const PREVIEW_MEDIA_BY_KEY: Record<
  string,
  { src: string; alt: string; caption: string }
> = {
  home: DEFAULT_PREVIEW,
  menu: {
    src: '/images/tenants/saffron-and-salt/dish-tasting-bowls.jpg',
    alt: 'Paired ceramic tasting bowls on honed dark slate',
    caption: 'Small plates, hearth seafood, and single-estate coffee.',
  },
  reservations: {
    src: '/images/tenants/saffron-and-salt/table-arched-window.jpg',
    alt: 'Linen-draped dining table beside arched French windows',
    caption: 'Reserve an evening dining table or morning coffee seating.',
  },
  gallery: {
    src: '/images/tenants/saffron-and-salt/interior-veranda-dining.jpg',
    alt: 'Morning colonnade veranda dining tables with warm timber beams',
    caption: 'Architectural colonnades, stoneware plates, and cellar light.',
  },
  contact: {
    src: '/images/tenants/saffron-and-salt/detail-timber-library.jpg',
    alt: 'Warm teak library lounge with mullioned garden doors',
    caption: 'Private dining alcoves, dietary guidance, and host desk.',
  },
  credits: {
    src: '/images/tenants/saffron-and-salt/story-spice-mortar.jpg',
    alt: 'Marble spice mortar with crimson chillies and curry leaves',
    caption: 'Open licensing and photographic attribution index.',
  },
};

export function RestaurantNav({
  brandName,
  homeHref = '/s/saffron-and-salt',
  links,
  activeKey,
  ctaLabel = 'Reserve a Table',
  ctaHref,
  onSelectLink,
  onCtaClick,
  sticky = true,
  overlayHero = false,
  isDemo = false,
  demoNotice,
  className,
}: RestaurantNavProps) {
  const [open, setOpen] = React.useState(false);
  const [hoveredKey, setHoveredKey] = React.useState<string | null>(null);
  const [scrolled, setScrolled] = React.useState(false);
  const reduced = useReducedMotion();
  const { theme, mode, scopeClassName, scopeStyle } = useThemeScope();

  React.useEffect(() => {
    if (!overlayHero) return;
    const onScroll = () => {
      setScrolled(window.scrollY > 56);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [overlayHero]);

  const isTransparent = overlayHero && !scrolled;

  // Determine if we're in public demo mode (homeHref is '/') or tenant mode
  const isPublicDemo = homeHref === '/';
  const slugMatch = isPublicDemo ? null : homeHref.match(/^\/s\/([^/?#]+)/);
  const creditsHref = isPublicDemo
    ? '/credits'
    : slugMatch
      ? `/s/${slugMatch[1]}/credits`
      : '#credits';
  const menuLink = links.find((l) => l.key === 'menu');

  const overlayLinks: readonly RestaurantNavLink[] = [
    ...links,
    { key: 'credits', label: 'Photography Credits', href: creditsHref },
  ];

  const activePreview = PREVIEW_MEDIA_BY_KEY[hoveredKey ?? activeKey] ?? DEFAULT_PREVIEW;

  return (
    <header
      data-transparent-nav={isTransparent ? 'true' : 'false'}
      className={cn(
        'z-40 transition-colors duration-300',
        overlayHero ? 'fixed inset-x-0 top-0' : sticky && 'sticky top-0',
        isTransparent
          ? 'bg-gradient-to-b from-[#141210]/72 via-[#141210]/32 to-transparent text-[#F8F6F0]'
          : 'border-b border-[#D8D2C7] bg-[#F8F6F0]/95 text-[#141210] backdrop-blur-md',
        className
      )}
    >
      {isDemo && demoNotice ? (
        <div
          className={cn(
            'border-b px-4 py-1 text-center text-[11.5px] transition-colors duration-300',
            isTransparent
              ? 'border-[#F8F6F0]/12 bg-[#141210]/45 text-[#F8F6F0]/88'
              : 'border-[#D8D2C7] bg-[#EFECE5] text-[#433E38]'
          )}
        >
          <span>{demoNotice}</span>
        </div>
      ) : null}

      <div className="mx-auto flex max-w-[var(--container-editorial)] items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
        <Link
          href={homeHref}
          aria-label={`${brandName} home`}
          className="focus-visible:outline-offset-4"
        >
          <BrandMark inverted={isTransparent} name={brandName} />
        </Link>

        <nav aria-label="Primary actions" className="flex items-center gap-3 sm:gap-5">
          {menuLink?.href ? (
            <Link
              href={menuLink.href}
              aria-current={activeKey === 'menu' ? 'page' : undefined}
              onClick={() => onSelectLink?.('menu')}
              className={cn(
                'relative hidden py-1.5 text-sm font-medium whitespace-nowrap transition-colors sm:inline-flex',
                isTransparent
                  ? 'text-[#F8F6F0]/90 hover:text-[#D99532]'
                  : activeKey === 'menu'
                    ? 'text-[#641F2B]'
                    : 'text-[#141210]/85 hover:text-[#641F2B]'
              )}
            >
              <span>Menu</span>
              {activeKey === 'menu' ? (
                <span className="absolute right-0 -bottom-0.5 left-0 h-[1.5px] bg-[#641F2B]" />
              ) : null}
            </Link>
          ) : null}

          {ctaHref ? (
            <MagneticCta className="hidden md:inline-flex">
              <Link
                href={ctaHref}
                className={cn(
                  'group inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] px-4.5 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                  isTransparent
                    ? 'bg-[#F8F6F0] text-[#141210] hover:bg-[#D99532] hover:text-[#141210]'
                    : 'bg-[#641F2B] text-[#F8F6F0] hover:bg-[#4E1721]'
                )}
              >
                <span>{ctaLabel}</span>
                <ArrowRight
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </MagneticCta>
          ) : (
            <button
              type="button"
              onClick={onCtaClick}
              className={cn(
                'hidden min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-4.5 py-2 text-sm font-medium whitespace-nowrap transition-colors md:inline-flex',
                isTransparent
                  ? 'bg-[#F8F6F0] text-[#141210] hover:bg-[#D99532]'
                  : 'bg-[#641F2B] text-[#F8F6F0] hover:bg-[#4E1721]'
              )}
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
                aria-label="Open page navigation"
                className={cn(
                  'inline-flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border px-3.5 text-sm font-medium whitespace-nowrap transition-colors',
                  isTransparent
                    ? 'border-[#F8F6F0]/35 bg-[#141210]/40 text-[#F8F6F0] hover:border-[#F8F6F0] hover:bg-[#141210]/70'
                    : 'border-[#C8C1B4] bg-transparent text-[#141210] hover:border-[#641F2B] hover:bg-[#EFECE5]'
                )}
              >
                <span aria-hidden="true" className="flex w-4 flex-col gap-1">
                  <span className="block h-[1.5px] w-full bg-current" />
                  <span className="block h-[1.5px] w-3 bg-current" />
                </span>
                <span>Explore</span>
              </button>
            </DialogPrimitive.Trigger>

            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay
                data-theme={theme}
                data-mode={theme === 'dashboard' ? mode : undefined}
                data-overlay="true"
                className="fixed inset-0 z-50 bg-[#141210]/75 backdrop-blur-xs"
              />
              <DialogPrimitive.Content
                data-theme={theme}
                data-mode={theme === 'dashboard' ? mode : undefined}
                data-testid="restaurant-nav-overlay"
                aria-describedby="nav-overlay-desc"
                style={{ backgroundColor: '#141210', color: '#F8F6F0', ...scopeStyle }}
                className={cn(
                  'fixed inset-0 z-50 overflow-y-auto bg-[#141210] text-[#F8F6F0] focus:outline-none',
                  scopeClassName
                )}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_78%_28%,rgba(100,31,43,0.34),transparent_62%)]"
                />

                <motion.div
                  initial={
                    reduced ? false : { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.92 }
                  }
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
                  exit={
                    reduced
                      ? undefined
                      : { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.9 }
                  }
                  transition={{ duration: reduced ? 0 : 0.44, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 mx-auto flex min-h-full max-w-[var(--container-editorial)] flex-col justify-between px-4 py-6 sm:px-8 sm:py-8"
                >
                  {/* Overlay Top Bar */}
                  <div className="flex items-center justify-between gap-4 border-b border-[#F8F6F0]/12 pb-5">
                    <Link
                      href={homeHref}
                      onClick={() => setOpen(false)}
                      className="focus-visible:outline-offset-4"
                    >
                      <BrandMark inverted name={brandName} />
                    </Link>

                    <DialogPrimitive.Title className="sr-only">
                      {brandName} Site Directory
                    </DialogPrimitive.Title>
                    <p id="nav-overlay-desc" className="sr-only">
                      Navigate directly to the Saffron &amp; Salt home, digital menu,
                      table reservations, gallery, contact host desk, or attribution
                      credits.
                    </p>

                    <DialogPrimitive.Close
                      aria-label="Close navigation"
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[#F8F6F0]/25 bg-transparent px-3.5 text-sm font-medium text-[#F8F6F0] transition-colors hover:border-[#D99532] hover:bg-[#641F2B]"
                    >
                      <span>Close</span>
                      <X className="size-4" aria-hidden="true" />
                    </DialogPrimitive.Close>
                  </div>

                  {/* Dominant Typographic Links & Interactive Contextual Photograph */}
                  <div className="my-8 grid gap-12 lg:grid-cols-12 lg:items-center">
                    <nav
                      aria-label="Full screen restaurant navigation"
                      className="divide-y divide-[#F8F6F0]/10 border-y border-[#F8F6F0]/10 lg:col-span-6"
                    >
                      {overlayLinks.map((item, idx) => {
                        const isActive = item.key === activeKey;
                        const innerRow = (
                          <div className="overflow-hidden py-3.5 sm:py-4.5">
                            <motion.div
                              initial={reduced ? false : { y: '100%', opacity: 0.2 }}
                              animate={{ y: '0%', opacity: 1 }}
                              transition={{
                                duration: reduced ? 0 : 0.42,
                                delay: reduced ? 0 : 0.08 + idx * 0.045,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className="group flex items-center justify-between gap-4"
                            >
                              <span
                                className={cn(
                                  'font-[family-name:var(--font-display)] text-3xl leading-[1.08] font-normal tracking-[-0.02em] transition-transform duration-300 sm:text-5xl',
                                  isActive
                                    ? 'text-[#D99532]'
                                    : 'text-[#F8F6F0] group-hover:translate-x-2'
                                )}
                              >
                                {item.label}
                              </span>
                              <ArrowUpRight
                                className={cn(
                                  'size-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
                                  isActive ? 'text-[#D99532]' : 'text-[#F8F6F0]/50'
                                )}
                                aria-hidden="true"
                              />
                            </motion.div>
                          </div>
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
                            {innerRow}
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
                            {innerRow}
                          </button>
                        );
                      })}
                    </nav>

                    {/* Desktop Frameless Live Context Preview */}
                    <div className="hidden lg:col-span-6 lg:block">
                      <figure className="space-y-3">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-sm)] bg-[#1E1A18]">
                          <AnimatePresence mode="wait">
                            <motion.div
                              key={activePreview.src}
                              initial={reduced ? false : { opacity: 0.35, scale: 1.03 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={reduced ? undefined : { opacity: 0.25 }}
                              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                              className="relative size-full"
                            >
                              <Image
                                src={activePreview.src}
                                alt={activePreview.alt}
                                fill
                                loading="eager"
                                sizes="(max-width: 1280px) 45vw, 560px"
                                className="photo-editorial-grade object-cover object-center"
                              />
                            </motion.div>
                          </AnimatePresence>
                        </div>
                        <figcaption className="text-sm text-[#CBC4B8]">
                          {activePreview.caption}
                        </figcaption>
                      </figure>
                    </div>
                  </div>

                  {/* Overlay Clean Footer */}
                  <div className="flex flex-col justify-between gap-4 border-t border-[#F8F6F0]/12 pt-5 sm:flex-row sm:items-center">
                    <p className="text-sm text-[#CBC4B8]">
                      Tue – Sun · Coffee Bar from 09:00 AM · Dining Room 12:00 PM – 11:00
                      PM IST · Closed Mondays
                    </p>
                    {ctaHref ? (
                      <Link
                        href={ctaHref}
                        onClick={() => setOpen(false)}
                        className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-[var(--radius-sm)] bg-[#641F2B] px-5 text-sm font-medium text-[#F8F6F0] transition-colors hover:bg-[#D99532] hover:text-[#141210]"
                      >
                        <span>{ctaLabel}</span>
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </motion.div>
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </nav>
      </div>
    </header>
  );
}
