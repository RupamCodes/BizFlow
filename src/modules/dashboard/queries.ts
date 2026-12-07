import { getRestaurantMenu } from '@/modules/menu/queries';
import { getRestaurantReservationConfig } from '@/modules/reservations/config';
import {
  formatRestaurantDateDisplay,
  getZonedDateTimeParts,
} from '@/modules/reservations/timezone';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';
import {
  buildDemoEnquiryInbox,
  buildDemoReservationQueue,
  buildMenuSummary,
  buildRecentActivity,
  buildWebsiteSummary,
  deriveOperationalMetrics,
} from './demo-data';
import type {
  DashboardOverviewData,
  DashboardPreviewPageData,
  DashboardPreviewSectionKey,
} from './types';
import { getDefaultDashboardWorkspaceSlug, resolveDashboardWorkspace } from './workspace';

/**
 * Canonical Phase 04A query entrypoint for the BizFlow Operational Overview.
 * Combines live canonical menu/website data with structured synthetic demonstration
 * queues; designed to be swapped cleanly with authenticated Supabase queries in Phase 05.
 */
export function getDashboardOverview(
  slug?: string,
  now: Date = new Date()
): DashboardOverviewData | null {
  const workspace = resolveDashboardWorkspace(slug);
  if (!workspace) {
    return null;
  }

  const menu = getRestaurantMenu(workspace.businessSlug);
  const siteContent = getRestaurantSiteContent(workspace.businessSlug);
  const reservationConfig = getRestaurantReservationConfig(workspace.businessSlug);

  if (!menu || !siteContent || !reservationConfig) {
    return null;
  }

  const todayIstIso = getZonedDateTimeParts(now, workspace.timezone).dateStr;
  const businessLocalDateDisplay = formatRestaurantDateDisplay(
    todayIstIso,
    workspace.timezone
  );

  const menuSummary = buildMenuSummary(menu);
  const reservationQueue = buildDemoReservationQueue(
    workspace.businessSlug,
    reservationConfig,
    now
  );
  const enquiryInbox = buildDemoEnquiryInbox(workspace.businessSlug);
  const metrics = deriveOperationalMetrics(menuSummary, reservationQueue, enquiryInbox);
  const websiteSummary = buildWebsiteSummary(siteContent);
  const recentActivity = buildRecentActivity(menuSummary, reservationQueue, enquiryInbox);

  return {
    workspace,
    businessLocalDateIso: todayIstIso,
    businessLocalDateDisplay,
    metrics,
    menuSummary,
    reservationQueue,
    enquiryInbox,
    websiteSummary,
    recentActivity,
    disclaimer:
      'Demonstration Workspace Only (Unauthenticated Preview): Menu counts reflect the current showcase dataset, while queued reservations and enquiries are synthetic demo fixtures with no live customer PII or backend persistence.',
  };
}

export function getDashboardSectionPreview(
  sectionKey: DashboardPreviewSectionKey,
  slug?: string,
  now: Date = new Date()
): DashboardPreviewPageData | null {
  const targetSlug = slug ?? getDefaultDashboardWorkspaceSlug();
  const overview = getDashboardOverview(targetSlug, now);
  if (!overview) {
    return null;
  }

  const { workspace, metrics, menuSummary, websiteSummary } = overview;

  switch (sectionKey) {
    case 'menu':
      return {
        workspace,
        sectionKey,
        title: 'Menu & QR Management',
        plannedPhase: 'Phase 04B',
        description:
          'Manage dish pricing in INR, toggle daily item availability, curate category ordering, and generate print-ready table QR links.',
        statusNote:
          'Interactive dish editing, pricing mutations, and QR export are scheduled for Phase 04B and intentionally disabled during Phase 04A.',
        plannedCapabilities: [
          'Create, edit, and reorder menu categories and dishes without code deploys.',
          'One-click availability toggle (86’d status) synced cleanly with /s/saffron-and-salt/menu.',
          'Dietary tag validation and allergen disclosure management.',
          'Branded table QR sheet generation targeting the digital menu URL.',
        ],
        currentStats: [
          { label: 'Active Dishes', value: metrics.totalMenuItems },
          {
            label: 'Available Today',
            value: metrics.availableMenuItems,
            note: `${metrics.unavailableMenuItems} unavailable`,
          },
          { label: 'Visible Categories', value: menuSummary.visibleCategoriesCount },
          { label: 'Homepage Featured', value: menuSummary.featuredItemsCount },
        ],
        publicAction: {
          label: 'Inspect Public Digital Menu',
          href: `${workspace.publicSitePath}/menu`,
        },
      };

    case 'reservations':
      return {
        workspace,
        sectionKey,
        title: 'Reservation Request Manager',
        plannedPhase: 'Phase 04C',
        description:
          'Filter table requests in restaurant local time (IST), confirm or decline bookings, and record host seating notes.',
        statusNote:
          'Status mutations (pending → confirmed/rejected/cancelled/completed) and staff notes arrive in Phase 04C.',
        plannedCapabilities: [
          'Filter incoming requests by status (Pending, Confirmed, Rejected, Cancelled, Completed) and dining date.',
          'Inspect party size, occasion tags, special requests, and reference codes cleanly.',
          'Update booking statuses and record internal host desk notes.',
        ],
        currentStats: [
          { label: 'Demo Queue Total', value: metrics.totalDemoReservations },
          { label: 'Pending Review', value: metrics.pendingReservationsCount },
          { label: 'Confirmed Seatings', value: metrics.confirmedReservationsCount },
          {
            label: 'Upcoming Demo Guests',
            value: metrics.upcomingReservationGuestsCount,
          },
        ],
        publicAction: {
          label: 'View Guest Reservation Page',
          href: `${workspace.publicSitePath}/reservations`,
        },
      };

    case 'enquiries':
      return {
        workspace,
        sectionKey,
        title: 'Customer & Private Event Enquiries',
        plannedPhase: 'Phase 04C',
        description:
          'Triage private dining buyouts, corporate gatherings, large group requests, and dietary feedback from a unified inbox.',
        statusNote:
          'Enquiry workflow transitions (new → in_progress → resolved → archived) and reply tracking are scheduled for Phase 04C.',
        plannedCapabilities: [
          'Filter enquiries by category (Private Dining, Large Group, Corporate, General, Feedback) and status.',
          'Review optional event date and approximate guest counts alongside message threads.',
          'Track internal coordinator follow-up notes once Supabase auth and persistence land in Phase 05.',
        ],
        currentStats: [
          { label: 'Demo Inbox Total', value: metrics.totalDemoEnquiries },
          { label: 'New Enquiries', value: metrics.newEnquiriesCount },
          { label: 'In Progress', value: metrics.inProgressEnquiriesCount },
          { label: 'Open Event Leads', value: metrics.openEventEnquiriesCount },
        ],
        publicAction: {
          label: 'View Public Contact Page',
          href: `${workspace.publicSitePath}/contact`,
        },
      };

    case 'website':
      return {
        workspace,
        sectionKey,
        title: 'Website Content & Publishing Overview',
        plannedPhase: 'Phase 04D',
        description:
          'Edit restaurant hero storytelling, section visibility, gallery curation, and hospitality hours synced to the public website.',
        statusNote:
          'Inline section copy editing and gallery ordering controls arrive in Phase 04D; custom domain mapping and persistence follow later.',
        plannedCapabilities: [
          'Edit Hero copy, Story pillars, Dining Experience descriptions, and Visit information.',
          'Control public section visibility toggles and featured homepage dish/gallery selections.',
          'Inspect public site status and preview all live demonstration routes.',
        ],
        currentStats: [
          { label: 'Active Site Routes', value: websiteSummary.surfaces.length },
          { label: 'Indexing Policy', value: websiteSummary.indexingPolicy },
          { label: 'Tenant Path', value: workspace.publicSitePath },
          { label: 'Live Domain Status', value: 'Demo Only' },
        ],
        publicAction: {
          label: 'Open Restaurant Homepage',
          href: workspace.publicSitePath,
        },
      };

    case 'settings':
      return {
        workspace,
        sectionKey,
        title: 'Workspace & Hospitality Settings',
        plannedPhase: 'Phase 04D',
        description:
          'Configure restaurant identity, opening hours, Asia/Kolkata booking limits, INR currency format, and future team membership roles.',
        statusNote:
          'Settings editing, user authentication, and team role management are deferred to Phases 04D and 05.',
        plannedCapabilities: [
          'Manage closed weekdays, advance booking horizons, and seating slot intervals.',
          'Review workspace appearance defaults and team access roles (Owner, Manager, Staff).',
          'Configure database-backed tenant publishing and authentication requirements in Phase 05.',
        ],
        currentStats: [
          { label: 'Configured Timezone', value: workspace.timezone },
          { label: 'Currency Standard', value: workspace.currency },
          { label: 'Auth Status', value: 'Demo Preview' },
          { label: 'Theme Default', value: 'Light (Dashboard)' },
        ],
      };
  }
}
