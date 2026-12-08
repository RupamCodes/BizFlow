'use client';

import Link from 'next/link';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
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
  publicDemo?: boolean;
}

export function RestaurantFooter({
  identity,
  navigation,
  hours,
  contact,
  publicDemo = false,
}: RestaurantFooterProps) {
  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="overflow-hidden border-t border-[#F8F6F0]/12 bg-[#141210] px-4 pt-16 pb-10 text-[#F8F6F0] sm:px-8 sm:pt-24">
      <div className="mx-auto max-w-[var(--container-editorial)]">
        <div className="grid gap-10 border-b border-[#F8F6F0]/12 pb-14 md:grid-cols-12">
          <div className="space-y-4 md:col-span-4">
            <h2 className="font-[family-name:var(--font-display)] text-3xl leading-[1.1] font-normal sm:text-4xl">
              Visit {identity.name}
            </h2>
            <address className="space-y-1 text-sm leading-relaxed text-[#CBC4B8] not-italic">
              <p>{contact.addressLine1}</p>
              <p>{contact.addressLine2}</p>
              <p className="pt-2 text-sm text-[#F8F6F0] tabular-nums">
                {contact.phoneDisplay}
              </p>
              <p className="text-sm text-[#D99532]">{contact.email}</p>
            </address>
          </div>

          <div className="space-y-3 md:col-span-4">
            <h3 className="text-sm font-medium text-[#F8F6F0]">Opening Hours (IST)</h3>
            <dl className="divide-y divide-[#F8F6F0]/10 text-sm">
              {hours.map((row) => (
                <div
                  key={row.days}
                  className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:justify-between"
                >
                  <dt className="text-[#F8F6F0]/90">{row.days}</dt>
                  <dd className="text-[#CBC4B8] tabular-nums">{row.hours}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-3 md:col-span-2">
            <h3 className="text-sm font-medium text-[#F8F6F0]">Explore</h3>
            <nav
              aria-label="Footer navigation"
              className="flex flex-col space-y-2 text-sm"
            >
              {navigation.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className="text-[#CBC4B8] transition-colors hover:text-[#F8F6F0]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={publicDemo ? '/credits' : `/s/${identity.slug}/credits`}
                className="text-[#D99532] transition-colors hover:text-[#F8F6F0]"
              >
                Photography Credits
              </Link>
            </nav>
          </div>

          <div className="flex flex-col justify-between gap-6 md:col-span-2 md:items-end">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex min-h-[40px] w-fit cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[#F8F6F0]/22 bg-transparent px-4 py-2 text-sm text-[#F8F6F0] transition-colors hover:border-[#D99532] hover:bg-[#641F2B]"
            >
              <span>Back to Top</span>
              <ArrowUp className="size-3.5" aria-hidden="true" />
            </button>

            <p className="text-sm text-[#CBC4B8] md:text-right">{identity.city}</p>
          </div>
        </div>

        {/* Monumental Wordmark Closing Signature */}
        <p
          aria-hidden="true"
          className="my-10 text-center font-[family-name:var(--font-display)] text-[clamp(2.4rem,12vw,11.25rem)] leading-[0.9] font-normal tracking-[-0.025em] whitespace-nowrap text-[#F8F6F0] select-none"
        >
          {identity.name}
        </p>

        {/* Honest Demonstration Disclosure & Commercial Attribution */}
        <div className="flex flex-col justify-between gap-4 border-t border-[#F8F6F0]/12 pt-6 text-xs text-[#CBC4B8] sm:flex-row sm:items-center">
          <p className="max-w-2xl leading-relaxed">
            {identity.demoNotice} {contact.demoDisclaimer}
          </p>
          <div className="flex shrink-0 items-center gap-5">
            {publicDemo ? (
              <a
                href="https://www.rupam.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#F8F6F0] transition-colors hover:text-[#D99532]"
              >
                <span>Get a website like this</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            ) : (
              <>
                <Link
                  href="/dashboard"
                  className="font-medium text-[#D99532] transition-colors hover:text-[#F8F6F0] hover:underline"
                >
                  Manage in BizFlow
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 font-medium text-[#F8F6F0] transition-colors hover:text-[#D99532]"
                >
                  <span>BizFlow Platform</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
