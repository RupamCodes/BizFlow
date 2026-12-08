import type { ReactNode } from 'react';
import { ScrollProgressRule } from '@/components/motion/kinetic-primitives';
import { RestaurantFooter } from '@/components/site/restaurant-footer';
import { RestaurantNav } from '@/components/site/restaurant-nav';
import { RestaurantPageTransition } from '@/components/site/restaurant-page-transition';
import { SmoothScroll } from '@/components/site/smooth-scroll';
import type { RestaurantSiteContent } from '@/modules/website/types';

export interface RestaurantShellProps {
  content: RestaurantSiteContent;
  activeNavKey:
    | 'home'
    | 'menu'
    | 'story'
    | 'gallery'
    | 'visit'
    | 'reservations'
    | 'contact'
    | 'credits';
  overlayHero?: boolean;
  children: ReactNode;
  publicDemo?: boolean;
}

export function RestaurantShell({
  content,
  activeNavKey,
  overlayHero = false,
  children,
  publicDemo = false,
}: RestaurantShellProps) {
  const { identity, navigation, hero, visitAndReserve } = content;
  const demoLine = identity.isDemo
    ? `Demonstration venue — ${identity.demoNotice}`
    : undefined;

  // Determine base href based on deployment mode
  const baseHref = publicDemo ? '' : `/s/${identity.slug}`;

  return (
    <div
      id="top"
      className="restaurant-shell min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      <SmoothScroll />
      <ScrollProgressRule className="z-50 bg-[#D99532]" />

      {/* On inner pages, keep the compact demo notice in static document flow so the sticky header stays compact (64px) */}
      {!overlayHero && demoLine ? (
        <div className="border-b border-[#D8D2C7] bg-[#EFECE5] px-4 py-1.5 text-center text-[11.5px] text-[#433E38]">
          <span>{demoLine}</span>
        </div>
      ) : null}

      <RestaurantNav
        sticky
        overlayHero={overlayHero}
        isDemo={overlayHero && identity.isDemo}
        demoNotice={overlayHero ? demoLine : undefined}
        brandName={identity.name}
        locationLabel={identity.neighborhood}
        homeHref={baseHref}
        links={navigation}
        activeKey={activeNavKey}
        ctaLabel={hero.primaryCtaLabel}
        ctaHref={`${baseHref}/reservations`}
      />

      <RestaurantPageTransition>{children}</RestaurantPageTransition>

      <RestaurantFooter
        identity={identity}
        navigation={navigation}
        hours={visitAndReserve.hours}
        contact={visitAndReserve.contact}
        publicDemo={publicDemo}
      />
    </div>
  );
}
