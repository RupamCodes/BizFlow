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
}

export function RestaurantFooter({
  identity,
  navigation,
  hours,
  contact,
}: RestaurantFooterProps) {
  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="overflow-hidden border-t border-[#C3A272]/25 bg-[#190F12] px-4 pt-16 pb-10 text-[#F3E9D8] sm:px-8 sm:pt-24">
      <div className="mx-auto max-w-[var(--container-editorial)]">
        {/* 4-Column Editorial Closing Index */}
        <div className="grid gap-10 border-b border-[#C3A272]/20 pb-14 md:grid-cols-12">
          <div className="space-y-4 md:col-span-4">
            <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[#C3A272] uppercase">
              Dining Room &amp; Coffee Counter
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl leading-[1.06] font-normal sm:text-4xl">
              Find us at <em className="italic text-[#C3A272]">the evening table.</em>
            </h2>
            <address className="space-y-1 text-sm leading-relaxed text-[#D5C4B1] not-italic">
              <p>{contact.addressLine1}</p>
              <p>{contact.addressLine2}</p>
              <p className="pt-2 font-[family-name:var(--font-mono)] text-xs text-[#F3E9D8] tabular-nums">
                {contact.phoneDisplay}
              </p>
              <p className="font-[family-name:var(--font-mono)] text-xs text-[#C3A272]">
                {contact.email}
              </p>
            </address>
          </div>

          <div className="space-y-4 md:col-span-4">
            <h3 className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[#C3A272] uppercase">
              Service Windows (IST)
            </h3>
            <dl className="divide-y divide-[#C3A272]/15 text-xs">
              {hours.map((row) => (
                <div
                  key={row.days}
                  className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:justify-between"
                >
                  <dt className="font-medium text-[#F3E9D8]">{row.days}</dt>
                  <dd className="font-[family-name:var(--font-mono)] text-[#D5C4B1] tabular-nums">
                    {row.hours}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-4 md:col-span-2">
            <h3 className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[#C3A272] uppercase">
              Directory
            </h3>
            <nav
              aria-label="Footer navigation"
              className="flex flex-col space-y-2.5 text-sm"
            >
              {navigation.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className="text-[#F3E9D8]/85 transition-colors hover:text-[#C3A272]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={`/s/${identity.slug}/credits`}
                className="text-[#C3A272] transition-colors hover:text-[#F3E9D8]"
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
              className="inline-flex min-h-[44px] w-fit cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[#C3A272]/45 bg-[#481923]/55 px-4 py-2 font-[family-name:var(--font-mono)] text-[10.5px] tracking-[0.14em] text-[#F3E9D8] uppercase transition-colors hover:border-[#C3A272] hover:bg-[#A34537]"
            >
              <span>Back to Top</span>
              <ArrowUp className="size-3.5" aria-hidden="true" />
            </button>

            <div className="space-y-1 text-left font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[#D5C4B1]/75 uppercase md:text-right">
              <p>Indiranagar (Showcase)</p>
              <p>Bengaluru · Karnataka</p>
            </div>
          </div>
        </div>

        {/* Monumental Wordmark Signature */}
        <p
          aria-hidden="true"
          className="my-10 text-center font-[family-name:var(--font-display)] text-[clamp(3.25rem,12.8vw,11.25rem)] leading-[0.88] font-normal tracking-[-0.02em] whitespace-nowrap text-[#F3E9D8] select-none"
        >
          {identity.name}
        </p>

        {/* Demonstration Disclosure & Restrained BizFlow Attribution */}
        <div className="flex flex-col justify-between gap-4 border-t border-[#C3A272]/20 pt-6 text-xs text-[#D5C4B1] sm:flex-row sm:items-center">
          <p className="max-w-2xl leading-relaxed">
            {identity.demoNotice} {contact.demoDisclaimer}
          </p>
          <div className="flex shrink-0 items-center gap-5">
            <Link
              href="/dashboard"
              className="font-medium text-[#C3A272] transition-colors hover:text-[#F3E9D8] hover:underline"
            >
              Manage in BizFlow
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-medium text-[#F3E9D8] transition-colors hover:text-[#C3A272]"
            >
              <span>BizFlow Platform</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
