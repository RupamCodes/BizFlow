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
      <ScrollProgressRule className="bg-[var(--accent-primary)]" />

      {/* Unobtrusive Demo Attribution Strip */}
      {identity.isDemo ? (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-center text-xs text-[var(--text-secondary)]">
          <span>
            <strong className="font-medium text-[var(--text-primary)]">
              Demonstration Website:
            </strong>{' '}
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
