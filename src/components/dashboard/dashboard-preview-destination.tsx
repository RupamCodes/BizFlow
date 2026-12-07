import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  Lock,
  Mail,
  Settings2,
} from 'lucide-react';
import { DashboardPageHeader } from '@/components/dashboard/dashboard-shell';
import { Alert } from '@/components/ui/alert';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getDashboardOverview } from '@/modules/dashboard/queries';
import type { DashboardPreviewPageData } from '@/modules/dashboard/types';
import { ENQUIRY_STATUS_LABELS } from '@/modules/enquiries/types';
import { RESERVATION_STATUS_LABELS } from '@/modules/reservations/types';

export interface DashboardPreviewDestinationProps {
  preview: DashboardPreviewPageData;
}

export function DashboardPreviewDestination({
  preview,
}: DashboardPreviewDestinationProps) {
  const overview = getDashboardOverview(preview.workspace.businessSlug);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        as="h1"
        eyebrow={`${preview.plannedPhase} Read-Only Preview`}
        title={preview.title}
        description={preview.description}
        actions={
          <>
            <StatusBadge variant="neutral">{preview.plannedPhase} Preview</StatusBadge>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard">
                <ArrowLeft aria-hidden="true" />
                <span>Back to Overview</span>
              </Link>
            </Button>
            {preview.publicAction ? (
              <Button asChild variant="primary" size="sm">
                <Link
                  href={preview.publicAction.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink aria-hidden="true" />
                  <span>{preview.publicAction.label}</span>
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      <Alert variant="info" title={`Upcoming Module — ${preview.plannedPhase}`}>
        {preview.statusNote} This workspace operates strictly as a read-only preview.
      </Alert>

      {/* 1. RESERVATIONS — Chronological Service Book & Seating Timeline */}
      {preview.sectionKey === 'reservations' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_minmax(0,1fr)] lg:items-start">
          <aside className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:sticky lg:top-[calc(var(--topbar-height)+1rem)]">
            <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
              Service Book · IST
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold">
              Queue Ledger
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {overview?.businessLocalDateDisplay}
            </p>

            <dl className="mt-5 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
              {preview.currentStats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-baseline justify-between py-3"
                >
                  <dt className="text-xs text-[var(--text-secondary)]">{stat.label}</dt>
                  <dd className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>

          <section aria-label="Chronological reservation schedule" className="space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
                Seating Schedule Timeline
              </h2>
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                Asia/Kolkata · Synthetic Fixtures
              </span>
            </div>

            <ol className="space-y-3">
              {overview?.reservationQueue.map((item) => (
                <li
                  key={item.id}
                  className="grid grid-cols-1 gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-center sm:p-5"
                >
                  <div className="border-b border-[var(--border-subtle)] pb-2 sm:border-r sm:border-b-0 sm:pr-4 sm:pb-0">
                    <time className="block font-[family-name:var(--font-mono)] text-sm font-bold text-[var(--text-primary)] tabular-nums">
                      {item.formattedTime}
                    </time>
                    <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                      {item.formattedShortDate}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[var(--text-primary)]">
                          {item.guestName}
                        </h3>
                        <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                          {item.referenceCode}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        <strong className="font-semibold text-[var(--text-primary)]">
                          {item.guestCount} guests
                        </strong>
                        {item.seatingNote
                          ? ` · ${item.seatingNote}`
                          : ' · Standard dining room'}
                      </p>
                      <p className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                        Received {item.receivedLabel}
                      </p>
                    </div>

                    <StatusBadge
                      variant={
                        item.status === 'pending'
                          ? 'warning'
                          : item.status === 'confirmed'
                            ? 'success'
                            : 'neutral'
                      }
                      dot
                    >
                      {RESERVATION_STATUS_LABELS[item.status]}
                    </StatusBadge>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      ) : null}

      {/* 2. ENQUIRIES — Guest Dispatch & Expandable Correspondence Inbox */}
      {preview.sectionKey === 'enquiries' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
          <aside className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
              <Mail className="size-3.5" aria-hidden="true" />
              <span>Correspondence Triage</span>
            </div>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold">
              Guest Inbox
            </h2>

            <dl className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
              {preview.currentStats.map((stat) => (
                <div key={stat.label} className="flex items-center justify-between py-3">
                  <dt className="text-xs text-[var(--text-secondary)]">{stat.label}</dt>
                  <dd className="font-[family-name:var(--font-mono)] text-base font-bold text-[var(--text-primary)] tabular-nums">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[11px] text-[var(--text-muted)]">
              Contact phone numbers &amp; emails are omitted in this unauthenticated demo.
            </p>
          </aside>

          <section
            aria-label="Guest enquiry threads"
            className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            {overview?.enquiryInbox.map((enquiry) => (
              <details key={enquiry.id} className="group">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[var(--bg-canvas)]/60">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-rail)] font-[family-name:var(--font-display)] text-sm font-bold"
                    >
                      {enquiry.senderName.slice(0, 1)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {enquiry.senderName}
                        </span>
                        <span className="rounded-[var(--radius-sm)] bg-[var(--bg-muted)] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-secondary)]">
                          {enquiry.categoryLabel}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                        {enquiry.subject}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <StatusBadge
                      variant={
                        enquiry.status === 'new'
                          ? 'info'
                          : enquiry.status === 'in_progress'
                            ? 'warning'
                            : 'success'
                      }
                      dot
                    >
                      {ENQUIRY_STATUS_LABELS[enquiry.status]}
                    </StatusBadge>
                    <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                      {enquiry.receivedLabel}
                    </span>
                  </div>
                </summary>

                <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 px-5 py-4 pl-16 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <p>
                    <strong className="font-medium text-[var(--text-primary)]">
                      Reference:
                    </strong>{' '}
                    <code className="font-[family-name:var(--font-mono)]">
                      {enquiry.referenceCode}
                    </code>
                    {enquiry.approximateGuests
                      ? ` · Approximate party: ${enquiry.approximateGuests} guests`
                      : ''}
                  </p>
                  <p className="mt-1.5 text-[var(--text-muted)]">
                    Synthetic demonstration record. Full message threads and reply
                    workflows arrive in Phase 04C.
                  </p>
                </div>
              </details>
            ))}
          </section>
        </div>
      ) : null}

      {/* 3. WEBSITE — Visual Storefront Studio & Route Index */}
      {preview.sectionKey === 'website' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[#161D19] text-[#F7F3EB] lg:col-span-5">
            <div className="relative h-56 w-full overflow-hidden">
              <Image
                src="/images/tenants/saffron-and-salt/hero-dining-room.jpg"
                alt="Saffron and Salt public storefront photograph"
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#161D19] via-[#161D19]/30 to-transparent" />
              <span className="absolute top-4 left-4 rounded-[var(--radius-sm)] bg-black/60 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#8ED5AD] uppercase">
                {overview?.websiteSummary.indexingPolicy}
              </span>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#EC7E5A] uppercase">
                  Active Public Storefront
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-serif-accent)] text-4xl font-medium">
                  {preview.workspace.businessName}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#BFC7BD]">
                  {overview?.websiteSummary.concept}
                </p>
              </div>

              <div className="border-t border-white/12 pt-4">
                <p className="font-[family-name:var(--font-mono)] text-[11px] text-[#BFC7BD]">
                  {overview?.websiteSummary.domainStatusLabel}
                </p>
                <Link
                  href={preview.workspace.publicSitePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-[var(--radius-md)] bg-[#F7F3EB] px-4 py-2 text-xs font-semibold text-[#161D19] transition-colors hover:bg-white"
                >
                  <span>Visit Live Journal</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
                Published Surfaces ({overview?.websiteSummary.surfaces.length})
              </h2>
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                {preview.workspace.publicSitePath}
              </span>
            </div>

            <ol className="divide-y divide-[var(--border-subtle)]">
              {overview?.websiteSummary.surfaces.map((surface, idx) => (
                <li key={surface.key}>
                  <Link
                    href={surface.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 py-4 transition-colors hover:bg-[var(--bg-canvas)]/60"
                  >
                    <div className="flex items-center gap-4">
                      <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-secondary)]">
                        0{idx + 1}
                      </span>
                      <div>
                        <p className="font-[family-name:var(--font-display)] text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                          {surface.label}
                        </p>
                        <p className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                          {surface.href} · {surface.statusLabel}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        </div>
      ) : null}

      {/* 4. SETTINGS — Architectural Configuration Specification Sheet */}
      {preview.sectionKey === 'settings' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
          <aside className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:sticky lg:top-[calc(var(--topbar-height)+1rem)]">
            <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
              <Settings2 className="size-3.5" aria-hidden="true" />
              <span>Configuration</span>
            </div>
            <nav
              aria-label="Settings sections"
              className="mt-4 space-y-1 text-xs font-medium"
            >
              <a
                href="#settings-identity"
                className="block rounded-[var(--radius-sm)] px-2.5 py-2 text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              >
                01 · Business Identity
              </a>
              <a
                href="#settings-locale"
                className="block rounded-[var(--radius-sm)] px-2.5 py-2 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              >
                02 · Locale &amp; Currency
              </a>
              <a
                href="#settings-access"
                className="block rounded-[var(--radius-sm)] px-2.5 py-2 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              >
                03 · Access &amp; Security
              </a>
            </nav>
          </aside>

          <div className="space-y-5">
            <section
              id="settings-identity"
              className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
            >
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
                01 · Business Identity
              </h2>
              <dl className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] text-sm">
                <div className="grid gap-2 py-3.5 sm:grid-cols-3">
                  <dt className="text-xs font-medium text-[var(--text-muted)]">
                    Restaurant
                  </dt>
                  <dd className="font-semibold sm:col-span-2">
                    {preview.workspace.businessName}
                  </dd>
                </div>
                <div className="grid gap-2 py-3.5 sm:grid-cols-3">
                  <dt className="text-xs font-medium text-[var(--text-muted)]">
                    Location
                  </dt>
                  <dd className="sm:col-span-2">
                    {preview.workspace.neighborhood}, {preview.workspace.city}
                  </dd>
                </div>
                <div className="grid gap-2 py-3.5 sm:grid-cols-3">
                  <dt className="text-xs font-medium text-[var(--text-muted)]">
                    Public Slug
                  </dt>
                  <dd className="font-[family-name:var(--font-mono)] text-xs sm:col-span-2">
                    {preview.workspace.publicSitePath}
                  </dd>
                </div>
              </dl>
            </section>

            <section
              id="settings-locale"
              className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
            >
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
                02 · Locale &amp; Currency Standards
              </h2>
              <dl className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] text-sm">
                <div className="grid gap-2 py-3.5 sm:grid-cols-3">
                  <dt className="text-xs font-medium text-[var(--text-muted)]">
                    Timezone
                  </dt>
                  <dd className="font-[family-name:var(--font-mono)] text-xs sm:col-span-2">
                    {preview.workspace.timezone} ({preview.workspace.timezoneLabel})
                  </dd>
                </div>
                <div className="grid gap-2 py-3.5 sm:grid-cols-3">
                  <dt className="text-xs font-medium text-[var(--text-muted)]">
                    Currency
                  </dt>
                  <dd className="font-[family-name:var(--font-mono)] text-xs sm:col-span-2">
                    {preview.workspace.currency} (Integer paise precision)
                  </dd>
                </div>
              </dl>
            </section>

            <section
              id="settings-access"
              className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
                  03 · Access &amp; Security Scope
                </h2>
                <Lock className="size-4 text-[var(--text-muted)]" aria-hidden="true" />
              </div>
              <dl className="mt-4 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] text-sm">
                <div className="grid gap-2 py-3.5 sm:grid-cols-3">
                  <dt className="text-xs font-medium text-[var(--text-muted)]">
                    Operator
                  </dt>
                  <dd className="sm:col-span-2">
                    {preview.workspace.account.displayName}
                  </dd>
                </div>
                <div className="grid gap-2 py-3.5 sm:grid-cols-3">
                  <dt className="text-xs font-medium text-[var(--text-muted)]">
                    Authentication
                  </dt>
                  <dd className="sm:col-span-2">
                    Demonstration preview · Supabase auth deferred to Phase 05
                  </dd>
                </div>
                <div className="grid gap-2 py-3.5 sm:grid-cols-3">
                  <dt className="text-xs font-medium text-[var(--text-muted)]">
                    Session Scope
                  </dt>
                  <dd className="text-xs text-[var(--text-secondary)] sm:col-span-2">
                    {preview.workspace.account.sessionNote}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      ) : null}

      {/* Planned Scope Disclosure */}
      <details className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5">
        <summary className="cursor-pointer font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--text-primary)]">
          Planned Roadmap Capabilities · {preview.plannedPhase}
        </summary>
        <ul className="mt-3 list-disc space-y-1.5 border-t border-[var(--border-subtle)] pt-3 pl-5 text-xs leading-relaxed text-[var(--text-secondary)]">
          {preview.plannedCapabilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
