import Link from 'next/link';
import { BrandMark } from '@/components/site/brand-mark';
import { EditorialContainer } from '@/components/site/editorial-container';
import { Divider } from '@/components/ui/divider';
import type {
  BusinessIdentity,
  ContactConfig,
  OpeningHourRow,
  SiteNavItem,
} from '@/modules/website/types';

export interface RestaurantFooterProps {
  identity: BusinessIdentity;
  navigation: readonly SiteNavItem[];
  hours: readonly OpeningHourRow[];
  contact: ContactConfig;
}

export function RestaurantFooter({
  identity,
  navigation,
  hours,
  contact,
}: RestaurantFooterProps) {
  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <EditorialContainer className="py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-12 lg:gap-12">
          {/* Brand Column */}
          <div className="space-y-4 md:col-span-5">
            <BrandMark name={identity.name} subtitle={identity.neighborhood} />
            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {identity.concept}. {identity.demoNotice}
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              {contact.demoDisclaimer}
            </p>
          </div>

          {/* Navigation Column */}
          <div className="space-y-3 md:col-span-2">
            <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--text-muted)] uppercase">
              Explore
            </p>
            <nav aria-label="Footer navigation" className="flex flex-col gap-2">
              {navigation.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className="w-fit text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={`/s/${identity.slug}#story`}
                className="w-fit text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
              >
                Our Story
              </Link>
              <Link
                href={`/s/${identity.slug}/credits`}
                className="w-fit text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
              >
                Photography Credits
              </Link>
            </nav>
          </div>

          {/* Hours Column */}
          <div className="space-y-3 md:col-span-3">
            <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--text-muted)] uppercase">
              Opening Hours
            </p>
            <dl className="space-y-2 text-sm">
              {hours.map((row) => (
                <div key={row.days} className="space-y-0.5">
                  <dt className="font-medium text-[var(--text-primary)]">{row.days}</dt>
                  <dd className="text-[var(--text-secondary)] tabular-nums">
                    {row.hours}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Contact Column */}
          <div className="space-y-3 md:col-span-2">
            <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--text-muted)] uppercase">
              Visit (Demo)
            </p>
            <address className="space-y-1.5 text-sm leading-relaxed text-[var(--text-secondary)] not-italic">
              <p>{contact.addressLine1}</p>
              <p>{contact.addressLine2}</p>
              <p className="pt-1 tabular-nums">{contact.phoneDisplay}</p>
              <p className="break-all text-xs text-[var(--text-muted)]">
                {contact.email}
              </p>
            </address>
          </div>
        </div>

        <Divider className="my-8" />

        <div className="flex flex-col items-start justify-between gap-3 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <p>
            {identity.name} · {identity.establishedNote} ({identity.city}) ·{' '}
            <Link
              href={`/s/${identity.slug}/credits`}
              className="underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent-primary)]"
            >
              Media &amp; CC Attribution
            </Link>
          </p>
          <p>
            Website architecture &amp; operations powered by{' '}
            <Link
              href="/"
              className="font-medium text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent-primary)]"
            >
              BizFlow
            </Link>
          </p>
        </div>
      </EditorialContainer>
    </footer>
  );
}
