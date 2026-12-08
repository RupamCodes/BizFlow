import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpRight,
  ExternalLink,
  FolderKanban,
  QrCode,
  UtensilsCrossed,
} from 'lucide-react';
import { MenuAvailabilityDial } from '@/components/dashboard/menu-availability-dial';
import {
  OverviewMenuAvailabilitySection,
  OverviewMenuDemoNotice,
} from '@/components/dashboard/overview-menu-live-slots';
import { Alert } from '@/components/ui/alert';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Surface } from '@/components/ui/surface';
import type { DashboardOverviewData } from '@/modules/dashboard/types';
import { ENQUIRY_STATUS_LABELS, type EnquiryStatus } from '@/modules/enquiries/types';
import {
  RESERVATION_STATUS_LABELS,
  type ReservationStatus,
} from '@/modules/reservations/types';

function getReservationStatusBadgeVariant(
  status: ReservationStatus
): 'warning' | 'success' | 'neutral' | 'destructive' {
  switch (status) {
    case 'pending':
      return 'warning';
    case 'confirmed':
      return 'success';
    case 'rejected':
    case 'cancelled':
      return 'destructive';
    case 'completed':
      return 'neutral';
  }
}

function getEnquiryStatusBadgeVariant(
  status: EnquiryStatus
): 'info' | 'warning' | 'success' | 'neutral' {
  switch (status) {
    case 'new':
      return 'info';
    case 'in_progress':
      return 'warning';
    case 'resolved':
      return 'success';
    case 'archived':
      return 'neutral';
  }
}

export interface OperationalOverviewProps {
  overview: DashboardOverviewData;
}

export function OperationalOverview({ overview }: OperationalOverviewProps) {
  const {
    workspace,
    businessLocalDateDisplay,
    metrics,
    reservationQueue,
    enquiryInbox,
    websiteSummary,
    recentActivity,
    disclaimer,
  } = overview;

  return (
    <div className="space-y-8">
      {/* Command Masthead */}
      <header className="flex flex-col gap-5 border-b border-[var(--border-subtle)] pb-6 xl:flex-row xl:items-end xl:justify-between">
        <div className="space-y-2">
          <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
            {businessLocalDateDisplay} · {workspace.timezoneLabel}
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-3xl leading-[1.02] font-bold tracking-[-0.035em] text-[var(--text-primary)] sm:text-5xl">
            Operational Overview
          </h1>
          <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
            {workspace.businessName} · {workspace.businessTypeLabel} — live catalog
            synchronization paired with synthetic service queues.
          </p>
        </div>

        {/* Integrated Quick Actions Dock */}
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="primary" size="sm">
            <Link href="/dashboard/menu">
              <UtensilsCrossed aria-hidden="true" />
              <span>Menu Workbench</span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/menu/categories">
              <FolderKanban aria-hidden="true" />
              <span>Categories</span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/menu/qr">
              <QrCode aria-hidden="true" />
              <span>QR Studio</span>
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link
              href={workspace.publicSitePath}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink aria-hidden="true" />
              <span>Public Journal</span>
            </Link>
          </Button>
        </div>
      </header>

      <Alert variant="info" title="Demonstration Workspace (Unauthenticated Preview)">
        {disclaimer} Public demonstration routes apply{' '}
        <code className="font-[family-name:var(--font-mono)] text-[11px]">noindex</code>{' '}
        search metadata for preview isolation; authentication and role-based database
        access are deferred to Phase 05.
      </Alert>

      <OverviewMenuDemoNotice />

      {/* Primary Asymmetric Stage: Botanical Readiness Dial + Chronological Service Queue */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <MenuAvailabilityDial />
        </div>

        {/* Reservation Service Timeline (Replaces Generic Table) */}
        <section
          aria-labelledby="overview-reservations-heading"
          className="flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 xl:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
                At The Table · {workspace.timezoneLabel}
              </p>
              <h2
                id="overview-reservations-heading"
                className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight"
              >
                Reservation Service Queue
              </h2>
            </div>

            <div className="flex items-center gap-6">
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)] uppercase">
                  Pending
                </p>
                <p className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--accent-secondary)] tabular-nums">
                  {metrics.pendingReservationsCount}
                </p>
              </div>
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)] uppercase">
                  Upcoming Guests
                </p>
                <p className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
                  {metrics.upcomingReservationGuestsCount}
                </p>
              </div>
              <Link
                href="/dashboard/reservations"
                className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
              >
                <span>Schedule</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <ol className="divide-y divide-[var(--border-subtle)]">
            {reservationQueue.slice(0, 5).map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="w-20 shrink-0">
                    <p className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                      {item.formattedTime}
                    </p>
                    <p className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                      {item.formattedShortDate}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className={
                      item.status === 'pending'
                        ? 'h-8 w-[3px] shrink-0 rounded bg-[var(--accent-secondary)]'
                        : item.status === 'confirmed'
                          ? 'h-8 w-[3px] shrink-0 rounded bg-[var(--accent-primary)]'
                          : 'h-8 w-[3px] shrink-0 rounded bg-[var(--border-strong)]'
                    }
                  />

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {item.guestName}
                      </p>
                      <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                        {item.referenceCode}
                      </span>
                    </div>
                    <p className="truncate text-xs text-[var(--text-secondary)]">
                      {item.guestCount} guests
                      {item.seatingNote ? ` · ${item.seatingNote}` : ''}
                    </p>
                  </div>
                </div>

                <StatusBadge variant={getReservationStatusBadgeVariant(item.status)} dot>
                  {RESERVATION_STATUS_LABELS[item.status]}
                </StatusBadge>
              </li>
            ))}
          </ol>

          <p className="border-t border-[var(--border-subtle)] pt-3 font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
            Synthetic demonstration booking queue · {metrics.confirmedReservationsCount}{' '}
            confirmed seatings
          </p>
        </section>
      </div>

      {/* Secondary Asymmetric Operations Stage */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <OverviewMenuAvailabilitySection />
        </div>

        {/* Guest Enquiry Dispatch */}
        <section
          aria-labelledby="overview-enquiries-heading"
          className="min-w-0 space-y-3 xl:col-span-4"
        >
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2
                id="overview-enquiries-heading"
                className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-[var(--text-primary)]"
              >
                Guest Enquiries
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {metrics.newEnquiriesCount} new · {metrics.openEventEnquiriesCount} event
                leads (PII omitted).
              </p>
            </div>
            <Link
              href="/dashboard/enquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:text-[var(--accent-secondary)]"
            >
              <span>Open Inbox</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <Surface padding="none" className="divide-y divide-[var(--border-subtle)]">
            {enquiryInbox.slice(0, 4).map((item) => (
              <article key={item.id} className="flex items-start gap-3 p-4">
                <span
                  aria-hidden="true"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-muted)] font-[family-name:var(--font-display)] text-xs font-bold text-[var(--text-primary)]"
                >
                  {item.senderName.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      {item.senderName}
                    </p>
                    <StatusBadge variant={getEnquiryStatusBadgeVariant(item.status)} dot>
                      {ENQUIRY_STATUS_LABELS[item.status]}
                    </StatusBadge>
                  </div>
                  <p className="line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {item.subject}
                  </p>
                  <p className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                    {item.categoryLabel}
                    {item.approximateGuests
                      ? ` · ~${item.approximateGuests} guests`
                      : ''}{' '}
                    · {item.receivedLabel}
                  </p>
                </div>
              </article>
            ))}
          </Surface>
        </section>

        {/* Storefront Portal + Recent Activity */}
        <div className="space-y-6 md:col-span-2 xl:col-span-3">
          {/* Saffron & Salt Visual Portal */}
          <section
            aria-labelledby="overview-website-heading"
            className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[#161D19] text-[#F7F3EB]"
          >
            <div className="relative h-28 w-full overflow-hidden">
              <Image
                src="/images/tenants/saffron-and-salt/hero-dining-room.jpg"
                alt="Saffron and Salt public storefront preview"
                fill
                sizes="360px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#161D19] via-[#161D19]/35 to-transparent" />
              <span className="absolute top-3 left-3 rounded-[var(--radius-sm)] bg-black/55 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#EC7E5A] uppercase">
                {websiteSummary.indexingPolicy}
              </span>
            </div>
            <div className="space-y-3 p-4">
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-widest text-[#BFC7BD] uppercase">
                  Front Door Online
                </p>
                <h2
                  id="overview-website-heading"
                  className="font-[family-name:var(--font-serif-accent)] text-2xl font-medium"
                >
                  {websiteSummary.businessName}
                </h2>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/12 pt-3 text-xs">
                <Link
                  href="/dashboard/website"
                  className="font-medium text-[#8ED5AD] hover:underline"
                >
                  Website Studio
                </Link>
                <Link
                  href={workspace.publicSitePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#F7F3EB] hover:text-[#EC7E5A]"
                >
                  <span>Visit</span>
                  <ExternalLink className="size-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          {/* Derived Activity Pulse */}
          <section aria-labelledby="overview-activity-heading" className="space-y-3">
            <h2
              id="overview-activity-heading"
              className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-tight text-[var(--text-primary)]"
            >
              Derived Activity
            </h2>
            <Surface padding="none" className="divide-y divide-[var(--border-subtle)]">
              {recentActivity.slice(0, 4).map((event) => (
                <div key={event.id} className="space-y-1 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge variant={event.badgeVariant}>
                      {event.badgeLabel}
                    </StatusBadge>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                      {event.timestampLabel}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    {event.title}
                  </p>
                </div>
              ))}
            </Surface>
          </section>
        </div>
      </div>
    </div>
  );
}
