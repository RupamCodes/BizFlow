import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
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
    <footer className="overflow-hidden bg-[#161D19] px-4 pt-16 pb-8 text-[#F7F3EB] sm:px-8 sm:pt-20">
      <div className="mx-auto max-w-[var(--container-editorial)]">
        <div className="grid gap-10 border-b border-white/14 pb-12 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#EC7E5A] uppercase">
              Dining Room &amp; Coffee Counter
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl leading-tight font-normal sm:text-4xl">
              Find us at the table.
            </h2>
            <address className="space-y-1 text-sm leading-relaxed text-[#BFC7BD] not-italic">
              <p>{contact.addressLine1}</p>
              <p>{contact.addressLine2}</p>
              <p className="pt-2 font-[family-name:var(--font-mono)] text-xs text-[#F7F3EB] tabular-nums">
                {contact.phoneDisplay}
              </p>
              <p className="font-[family-name:var(--font-mono)] text-xs text-[#BFC7BD]">
                {contact.email}
              </p>
            </address>
          </div>

          <div className="space-y-4 md:col-span-4">
            <h3 className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#EC7E5A] uppercase">
              Service Windows (IST)
            </h3>
            <dl className="divide-y divide-white/10 text-xs">
              {hours.map((row) => (
                <div
                  key={row.days}
                  className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:justify-between"
                >
                  <dt className="font-medium text-[#F7F3EB]">{row.days}</dt>
                  <dd className="font-[family-name:var(--font-mono)] text-[#BFC7BD] tabular-nums">
                    {row.hours}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-4 md:col-span-3">
            <h3 className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#EC7E5A] uppercase">
              Journal Index
            </h3>
            <nav
              aria-label="Footer navigation"
              className="flex flex-col space-y-2.5 text-sm"
            >
              {navigation.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className="text-[#F7F3EB]/85 transition-colors hover:text-[#EC7E5A]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={`/s/${identity.slug}/credits`}
                className="text-[#F7F3EB]/85 transition-colors hover:text-[#EC7E5A]"
              >
                Photography Credits
              </Link>
            </nav>
          </div>
        </div>

        {/* Monumental Editorial Wordmark */}
        <p
          aria-hidden="true"
          className="my-10 text-center font-[family-name:var(--font-display)] text-[clamp(3.25rem,13vw,11.5rem)] leading-[0.88] font-normal tracking-[-0.02em] whitespace-nowrap text-[#F7F3EB]/92 select-none"
        >
          {identity.name}
        </p>

        <div className="flex flex-col justify-between gap-4 border-t border-white/14 pt-6 text-xs text-[#BFC7BD] sm:flex-row sm:items-center">
          <p className="max-w-2xl leading-relaxed">
            {identity.demoNotice} {contact.demoDisclaimer}
          </p>
          <div className="flex shrink-0 items-center gap-4">
            <Link
              href="/dashboard"
              className="font-medium text-[#8ED5AD] hover:underline"
            >
              Manage in BizFlow
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-medium text-[#F7F3EB] hover:text-[#EC7E5A]"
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
