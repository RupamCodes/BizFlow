import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { DashboardPageHeader } from '@/components/dashboard/dashboard-shell';
import { Alert } from '@/components/ui/alert';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MetricDisplay } from '@/components/ui/metric';
import { Surface } from '@/components/ui/surface';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
    menuSummary,
    reservationQueue,
    enquiryInbox,
    websiteSummary,
    recentActivity,
    disclaimer,
  } = overview;

  return (
    <div className="space-y-6">
      <Alert variant="info" title="Demonstration Workspace (Unauthenticated Preview)">
        {disclaimer} Public demonstration routes apply{' '}
        <code className="font-[family-name:var(--font-mono)] text-[11px]">noindex</code>{' '}
        search metadata for preview isolation; authentication and role-based database
        access are deferred to Phase 05.
      </Alert>

      <DashboardPageHeader
        as="h1"
        title="Operational Overview"
        description={`${workspace.businessName} · ${workspace.businessTypeLabel} · ${businessLocalDateDisplay} (${workspace.timezoneLabel})`}
        actions={
          <>
            <StatusBadge
              variant="neutral"
              className="font-[family-name:var(--font-mono)]"
            >
              Synthetic + Catalog Snapshot
            </StatusBadge>
            <Button asChild variant="primary" size="sm">
              <Link
                href={workspace.publicSitePath}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink aria-hidden="true" />
                <span>View Website</span>
              </Link>
            </Button>
          </>
        }
      />

      {/* Restrained Operational KPI Strip */}
      <section aria-label="Operational summary metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricDisplay
            label="Total Menu Items"
            value={metrics.totalMenuItems}
            caption={`${metrics.visibleMenuCategories} active categories in catalog`}
          />
          <MetricDisplay
            label="Available Dishes"
            value={metrics.availableMenuItems}
            caption={`${metrics.unavailableMenuItems} unavailable today`}
          />
          <MetricDisplay
            label="Pending Reservations"
            value={metrics.pendingReservationsCount}
            caption={`${metrics.confirmedReservationsCount} confirmed · ${metrics.upcomingReservationGuestsCount} upcoming guests`}
          />
          <MetricDisplay
            label="New Enquiries"
            value={metrics.newEnquiriesCount}
            caption={`${metrics.inProgressEnquiriesCount} in progress · ${metrics.openEventEnquiriesCount} event leads`}
          />
        </div>
      </section>

      {/* Primary Operational Queues: Reservations + Enquiries */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Reservation Requests Queue */}
        <section
          aria-labelledby="overview-reservations-heading"
          className="min-w-0 space-y-3 xl:col-span-7"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="overview-reservations-heading"
                className="text-base font-semibold tracking-tight text-[var(--text-primary)]"
              >
                Reservation Requests Queue
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Pending requests prioritized first ({workspace.timezoneLabel} · synthetic
                demo records).
              </p>
            </div>
            <Link
              href="/dashboard/reservations"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] transition-colors hover:text-[var(--accent-primary-hover)]"
            >
              <span>Reservations preview</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>

          {/* Desktop & Tablet Table View */}
          <div className="hidden sm:block">
            <Table aria-label="Upcoming demonstration reservation requests">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col" className="px-3">
                    Reference
                  </TableHead>
                  <TableHead scope="col" className="px-3">
                    Guest
                  </TableHead>
                  <TableHead scope="col" className="px-3">
                    Seating (IST)
                  </TableHead>
                  <TableHead scope="col" className="px-3 text-right">
                    Guests
                  </TableHead>
                  <TableHead scope="col" className="px-3">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reservationQueue.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="px-3 py-2.5 font-[family-name:var(--font-mono)] text-xs whitespace-nowrap text-[var(--text-muted)]">
                      {item.referenceCode}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--text-primary)]">
                          {item.guestName}
                        </p>
                        {item.seatingNote ? (
                          <p className="truncate text-xs text-[var(--text-muted)]">
                            {item.seatingNote}
                          </p>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-2.5 whitespace-nowrap">
                      <p className="text-xs font-medium text-[var(--text-primary)]">
                        {item.formattedShortDate}
                      </p>
                      <p className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] tabular-nums">
                        {item.formattedTime}
                      </p>
                    </TableCell>
                    <TableCell numeric className="px-3 py-2.5">
                      {item.guestCount}
                    </TableCell>
                    <TableCell className="px-3 py-2.5">
                      <StatusBadge
                        variant={getReservationStatusBadgeVariant(item.status)}
                        dot
                      >
                        {RESERVATION_STATUS_LABELS[item.status]}
                      </StatusBadge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Stacked Card List */}
          <Surface
            padding="none"
            className="divide-y divide-[var(--border-subtle)] sm:hidden"
          >
            {reservationQueue.map((item) => (
              <div key={item.id} className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {item.guestName}
                    </p>
                    <p className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
                      {item.referenceCode}
                    </p>
                  </div>
                  <StatusBadge
                    variant={getReservationStatusBadgeVariant(item.status)}
                    dot
                  >
                    {RESERVATION_STATUS_LABELS[item.status]}
                  </StatusBadge>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                  <span>
                    {item.formattedDate} ·{' '}
                    <span className="font-[family-name:var(--font-mono)] tabular-nums">
                      {item.formattedTime}
                    </span>
                  </span>
                  <span className="font-[family-name:var(--font-mono)] font-medium text-[var(--text-primary)] tabular-nums">
                    {item.guestCount} guests
                  </span>
                </div>
              </div>
            ))}
          </Surface>
        </section>

        {/* Enquiry Inbox Preview */}
        <section
          aria-labelledby="overview-enquiries-heading"
          className="min-w-0 space-y-3 xl:col-span-5"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="overview-enquiries-heading"
                className="text-base font-semibold tracking-tight text-[var(--text-primary)]"
              >
                Enquiry Inbox Preview
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Recent guest questions &amp; event requests (contact details omitted).
              </p>
            </div>
            <Link
              href="/dashboard/enquiries"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] transition-colors hover:text-[var(--accent-primary-hover)]"
            >
              <span>Enquiries preview</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>

          <Surface padding="none" className="divide-y divide-[var(--border-subtle)]">
            {enquiryInbox.map((item) => (
              <div key={item.id} className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {item.senderName}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.subject}
                    </p>
                  </div>
                  <StatusBadge variant={getEnquiryStatusBadgeVariant(item.status)} dot>
                    {ENQUIRY_STATUS_LABELS[item.status]}
                  </StatusBadge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge variant="neutral">{item.categoryLabel}</StatusBadge>
                    {item.approximateGuests ? (
                      <span className="font-[family-name:var(--font-mono)] text-[11px] tabular-nums">
                        ~{item.approximateGuests} guests
                      </span>
                    ) : null}
                  </div>
                  <span className="font-[family-name:var(--font-mono)] text-[11px] tabular-nums">
                    {item.referenceCode} · {item.receivedLabel}
                  </span>
                </div>
              </div>
            ))}
          </Surface>
        </section>
      </div>

      {/* Secondary Row: Menu Availability + Website Overview + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-12">
        {/* Menu Availability Summary */}
        <section
          aria-labelledby="overview-menu-heading"
          className="min-w-0 space-y-3 xl:col-span-5"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="overview-menu-heading"
                className="text-base font-semibold tracking-tight text-[var(--text-primary)]"
              >
                Menu Availability Summary
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Live counts from canonical catalog ({menuSummary.featuredItemsCount}{' '}
                homepage signatures).
              </p>
            </div>
            <Link
              href="/dashboard/menu"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] transition-colors hover:text-[var(--accent-primary-hover)]"
            >
              <span>Menu preview</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>

          <Surface padding="md" className="space-y-4">
            <div className="space-y-3">
              {menuSummary.categoryBreakdown.map((category) => {
                const ratioPercent =
                  category.totalCount > 0
                    ? Math.round((category.availableCount / category.totalCount) * 100)
                    : 0;
                return (
                  <div key={category.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-medium text-[var(--text-primary)]">
                        {category.name}
                      </span>
                      <span className="font-[family-name:var(--font-mono)] text-[var(--text-secondary)] tabular-nums">
                        {category.availableCount}/{category.totalCount} available
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]"
                    >
                      <div
                        className="h-full bg-[var(--accent-primary)]"
                        style={{ width: `${ratioPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {menuSummary.unavailableItemNames.length > 0 ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2.5 text-xs text-[var(--text-secondary)]">
                <p className="font-medium text-[var(--text-primary)]">
                  Unavailable items ({menuSummary.unavailableItems})
                </p>
                <p className="mt-0.5 leading-relaxed">
                  {menuSummary.unavailableItemNames.join(' · ')}
                </p>
              </div>
            ) : null}
          </Surface>
        </section>

        {/* Website Surfaces Overview */}
        <section
          aria-labelledby="overview-website-heading"
          className="min-w-0 space-y-3 xl:col-span-4"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="overview-website-heading"
                className="text-base font-semibold tracking-tight text-[var(--text-primary)]"
              >
                Website Surfaces
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Public demo path:{' '}
                <code className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-primary)]">
                  {websiteSummary.publicSitePath}
                </code>
              </p>
            </div>
            <Link
              href="/dashboard/website"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] transition-colors hover:text-[var(--accent-primary-hover)]"
            >
              <span>Website preview</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>

          <Surface padding="md" className="space-y-4">
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[var(--text-primary)]">
                  {websiteSummary.businessName}
                </span>
                <StatusBadge variant="neutral">
                  {websiteSummary.indexingPolicy}
                </StatusBadge>
              </div>
              <p className="text-[var(--text-muted)]">
                {websiteSummary.domainStatusLabel}
              </p>
            </div>

            <ul className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
              {websiteSummary.surfaces.map((surface) => (
                <li
                  key={surface.key}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--text-primary)]">
                      {surface.label}
                    </p>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">
                      {surface.statusLabel}
                    </p>
                  </div>
                  <Link
                    href={surface.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)]"
                  >
                    <span>Open</span>
                    <ExternalLink aria-hidden="true" className="size-3" />
                  </Link>
                </li>
              ))}
            </ul>
          </Surface>
        </section>

        {/* Derived Activity Feed */}
        <section
          aria-labelledby="overview-activity-heading"
          className="min-w-0 space-y-3 md:col-span-2 xl:col-span-3"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="overview-activity-heading"
                className="text-base font-semibold tracking-tight text-[var(--text-primary)]"
              >
                Recent Activity
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Derived from demo queue &amp; catalog state.
              </p>
            </div>
          </div>

          <Surface padding="none" className="divide-y divide-[var(--border-subtle)]">
            {recentActivity.map((event) => (
              <div key={event.id} className="space-y-1.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <StatusBadge variant={event.badgeVariant}>
                    {event.badgeLabel}
                  </StatusBadge>
                  <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                    {event.timestampLabel}
                  </span>
                </div>
                <p className="text-xs font-medium text-[var(--text-primary)]">
                  {event.title}
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {event.detail}
                </p>
              </div>
            ))}
          </Surface>
        </section>
      </div>
    </div>
  );
}
