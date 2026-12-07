import type { ReactNode } from 'react';
import { ScrollProgressRule } from '@/components/motion/kinetic-primitives';
import { RestaurantFooter } from '@/components/site/restaurant-footer';
import { RestaurantNav } from '@/components/site/restaurant-nav';
import { RestaurantPageTransition } from '@/components/site/restaurant-page-transition';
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
  children: ReactNode;
}

export function RestaurantShell({
  content,
  activeNavKey,
  children,
}: RestaurantShellProps) {
  const { identity, navigation, hero, visitAndReserve } = content;

  return (
    <div
      id="top"
      className="restaurant-shell min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      <ScrollProgressRule className="z-50 bg-[#C3A272]" />

      {/* Restrained Luxury Demonstration Notice */}
      {identity.isDemo ? (
        <div className="border-b border-[#C3A272]/18 bg-[#190F12] px-4 py-1.5 text-center font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[#D5C4B1] uppercase">
          <span>
            <strong className="font-semibold text-[#C3A272]">Demonstration Venue:</strong>{' '}
            {identity.demoNotice}
          </span>
        </div>
      ) : null}

      <RestaurantNav
        sticky
        brandName={identity.name}
        locationLabel={identity.neighborhood}
        homeHref={`/s/${identity.slug}`}
        links={navigation}
        activeKey={activeNavKey}
        ctaLabel={hero.primaryCtaLabel}
        ctaHref={`/s/${identity.slug}/reservations`}
      />

      <RestaurantPageTransition>{children}</RestaurantPageTransition>

      <RestaurantFooter
        identity={identity}
        navigation={navigation}
        hours={visitAndReserve.hours}
        contact={visitAndReserve.contact}
      />
    </div>
  );
}
