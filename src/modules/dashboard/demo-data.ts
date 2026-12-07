import { ENQUIRY_CATEGORY_META } from '@/modules/enquiries/types';
import {
  ENQUIRY_STATUS_LABELS,
  type EnquiryCategory,
  type EnquiryStatus,
} from '@/modules/enquiries/types';
import type { RestaurantMenuData } from '@/modules/menu/types';
import {
  RESERVATION_OCCASION_LABELS,
  RESERVATION_STATUS_LABELS,
  type ReservationOccasion,
  type ReservationStatus,
  type RestaurantReservationConfig,
} from '@/modules/reservations/types';
import {
  addDaysToIsoDate,
  formatRestaurantDateDisplay,
  formatShortRestaurantDateDisplay,
  formatTime24To12,
  getIsoDateWeekday,
  getZonedDateTimeParts,
} from '@/modules/reservations/timezone';
import type { RestaurantSiteContent } from '@/modules/website/types';
import type {
  DashboardActivityRecord,
  DashboardEnquirySummary,
  DashboardMenuCategoryStat,
  DashboardMenuSummary,
  DashboardOperationalMetrics,
  DashboardReservationSummary,
  DashboardWebsiteSummary,
} from './types';

const RESERVATION_STATUS_PRIORITY: Readonly<Record<ReservationStatus, number>> = {
  pending: 0,
  confirmed: 1,
  completed: 2,
  cancelled: 3,
  rejected: 4,
};

const ENQUIRY_STATUS_PRIORITY: Readonly<Record<EnquiryStatus, number>> = {
  new: 0,
  in_progress: 1,
  resolved: 2,
  archived: 3,
};

interface SyntheticReservationSeed {
  id: string;
  referenceCode: string;
  guestName: string;
  /** Offset into open restaurant service dates: negative = recent past open day, 0+ = upcoming open days */
  openDayIndex: number;
  timeSlot: string;
  guestCount: number;
  status: ReservationStatus;
  occasion?: ReservationOccasion;
  seatingNote?: string;
  receivedLabel: string;
}

interface SyntheticEnquirySeed {
  id: string;
  referenceCode: string;
  senderName: string;
  category: EnquiryCategory;
  subject: string;
  receivedLabel: string;
  receivedAgeMinutes: number;
  status: EnquiryStatus;
  approximateGuests?: number;
}

const SAFFRON_DEMO_RESERVATION_SEEDS: readonly SyntheticReservationSeed[] = [
  {
    id: 'demo-res-1',
    referenceCode: 'DEMO-RES-4082',
    guestName: 'Aarav Menon (Demo)',
    openDayIndex: 0,
    timeSlot: '19:30',
    guestCount: 4,
    status: 'pending',
    occasion: 'anniversary',
    seatingNote: 'Courtyard corner requested',
    receivedLabel: '22m ago',
  },
  {
    id: 'demo-res-2',
    referenceCode: 'DEMO-RES-4081',
    guestName: 'Meera Nair (Demo)',
    openDayIndex: 0,
    timeSlot: '20:00',
    guestCount: 2,
    status: 'pending',
    occasion: 'casual',
    seatingNote: 'Gluten-free note',
    receivedLabel: '45m ago',
  },
  {
    id: 'demo-res-3',
    referenceCode: 'DEMO-RES-4079',
    guestName: 'Rohan Kulkarni (Demo)',
    openDayIndex: 1,
    timeSlot: '13:00',
    guestCount: 6,
    status: 'pending',
    occasion: 'business',
    seatingNote: 'Quiet table preferred',
    receivedLabel: '2h ago',
  },
  {
    id: 'demo-res-4',
    referenceCode: 'DEMO-RES-4076',
    guestName: 'Kavya Iyer (Demo)',
    openDayIndex: 0,
    timeSlot: '19:00',
    guestCount: 2,
    status: 'confirmed',
    occasion: 'casual',
    seatingNote: 'Peanut allergy noted',
    receivedLabel: 'Yesterday',
  },
  {
    id: 'demo-res-5',
    referenceCode: 'DEMO-RES-4073',
    guestName: 'Siddharth Rao (Demo)',
    openDayIndex: 2,
    timeSlot: '20:30',
    guestCount: 4,
    status: 'confirmed',
    occasion: 'birthday',
    seatingNote: 'Filter kaapi dessert tasting',
    receivedLabel: 'Yesterday',
  },
  {
    id: 'demo-res-6',
    referenceCode: 'DEMO-RES-4068',
    guestName: 'Priya Deshmukh (Demo)',
    openDayIndex: -1,
    timeSlot: '12:30',
    guestCount: 3,
    status: 'completed',
    occasion: 'casual',
    receivedLabel: 'Last service',
  },
];

const SAFFRON_DEMO_ENQUIRY_SEEDS: readonly SyntheticEnquirySeed[] = [
  {
    id: 'demo-enq-1',
    referenceCode: 'DEMO-ENQ-914',
    senderName: 'Vikram Shetty (Demo)',
    category: 'private-dining',
    subject: 'Evening courtyard buyout for studio dinner (22 guests)',
    receivedLabel: '18m ago',
    receivedAgeMinutes: 18,
    status: 'new',
    approximateGuests: 22,
  },
  {
    id: 'demo-enq-2',
    referenceCode: 'DEMO-ENQ-912',
    senderName: 'Ananya Hegde (Demo)',
    category: 'large-group',
    subject: 'Weekend family lunch table request for 11 guests',
    receivedLabel: '1h ago',
    receivedAgeMinutes: 65,
    status: 'new',
    approximateGuests: 11,
  },
  {
    id: 'demo-enq-3',
    referenceCode: 'DEMO-ENQ-909',
    senderName: 'Nikhil Verma (Demo)',
    category: 'corporate',
    subject: 'Coffee counter tasting & tiffin lunch for visiting team',
    receivedLabel: '4h ago',
    receivedAgeMinutes: 240,
    status: 'in_progress',
    approximateGuests: 14,
  },
  {
    id: 'demo-enq-4',
    referenceCode: 'DEMO-ENQ-904',
    senderName: 'Sushma Bhat (Demo)',
    category: 'general',
    subject: 'Jain preparation options on Small Plates menu',
    receivedLabel: '1d ago',
    receivedAgeMinutes: 1440,
    status: 'in_progress',
  },
  {
    id: 'demo-enq-5',
    referenceCode: 'DEMO-ENQ-898',
    senderName: 'Arjun Kamath (Demo)',
    category: 'feedback',
    subject: 'Notes from Sunday afternoon filter kaapi visit',
    receivedLabel: '2d ago',
    receivedAgeMinutes: 2880,
    status: 'resolved',
  },
];

function collectOpenServiceDate(
  todayIst: string,
  config: RestaurantReservationConfig,
  openIndex: number
): string {
  if (openIndex >= 0) {
    let found = -1;
    for (let offset = 0; offset <= 30; offset += 1) {
      const candidate = addDaysToIsoDate(todayIst, offset);
      const weekday = getIsoDateWeekday(candidate);
      if (weekday !== null && !config.closedWeekdays.includes(weekday)) {
        found += 1;
        if (found === openIndex) {
          return candidate;
        }
      }
    }
    return todayIst;
  }

  let found = 0;
  for (let offset = -1; offset >= -14; offset -= 1) {
    const candidate = addDaysToIsoDate(todayIst, offset);
    const weekday = getIsoDateWeekday(candidate);
    if (weekday !== null && !config.closedWeekdays.includes(weekday)) {
      found -= 1;
      if (found === openIndex) {
        return candidate;
      }
    }
  }
  return addDaysToIsoDate(todayIst, -1);
}

export function buildMenuSummary(menu: RestaurantMenuData): DashboardMenuSummary {
  const orderedCategories = [...menu.categories].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );

  const categoryBreakdown: DashboardMenuCategoryStat[] = orderedCategories.map(
    (category) => {
      const items = menu.items.filter((item) => item.categoryId === category.id);
      const availableCount = items.filter((item) => item.isAvailable).length;
      return {
        id: category.id,
        slug: category.slug,
        name: category.name,
        isVisible: category.isVisible,
        totalCount: items.length,
        availableCount,
        unavailableCount: items.length - availableCount,
      };
    }
  );

  const availableItems = menu.items.filter((item) => item.isAvailable);
  const unavailableItems = menu.items.filter((item) => !item.isAvailable);

  return {
    totalItems: menu.items.length,
    availableItems: availableItems.length,
    unavailableItems: unavailableItems.length,
    visibleCategoriesCount: orderedCategories.filter((c) => c.isVisible).length,
    totalCategoriesCount: orderedCategories.length,
    featuredItemsCount: menu.items.filter((item) => item.isFeatured).length,
    unavailableItemNames: unavailableItems.map((item) => item.name),
    categoryBreakdown,
  };
}

export function buildDemoReservationQueue(
  slug: string,
  config: RestaurantReservationConfig,
  now: Date
): readonly DashboardReservationSummary[] {
  if (slug !== 'saffron-and-salt') {
    return [];
  }

  const todayIst = getZonedDateTimeParts(now, config.timezone).dateStr;

  return SAFFRON_DEMO_RESERVATION_SEEDS.map((seed) => {
    const requestedDate = collectOpenServiceDate(todayIst, config, seed.openDayIndex);
    return {
      id: seed.id,
      referenceCode: seed.referenceCode,
      guestName: seed.guestName,
      requestedDate,
      formattedDate: formatRestaurantDateDisplay(requestedDate, config.timezone),
      formattedShortDate: formatShortRestaurantDateDisplay(
        requestedDate,
        config.timezone
      ),
      timeSlot: seed.timeSlot,
      formattedTime: formatTime24To12(seed.timeSlot),
      guestCount: seed.guestCount,
      status: seed.status,
      occasion: seed.occasion,
      seatingNote: seed.seatingNote,
      receivedLabel: seed.receivedLabel,
      isSyntheticDemo: true as const,
    };
  }).sort((a, b) => {
    const statusDiff =
      RESERVATION_STATUS_PRIORITY[a.status] - RESERVATION_STATUS_PRIORITY[b.status];
    if (statusDiff !== 0) return statusDiff;
    const dateDiff = a.requestedDate.localeCompare(b.requestedDate);
    if (dateDiff !== 0) return dateDiff;
    const timeDiff = a.timeSlot.localeCompare(b.timeSlot);
    if (timeDiff !== 0) return timeDiff;
    return a.referenceCode.localeCompare(b.referenceCode);
  });
}

export function buildDemoEnquiryInbox(slug: string): readonly DashboardEnquirySummary[] {
  if (slug !== 'saffron-and-salt') {
    return [];
  }

  return SAFFRON_DEMO_ENQUIRY_SEEDS.map((seed) => ({
    id: seed.id,
    referenceCode: seed.referenceCode,
    senderName: seed.senderName,
    category: seed.category,
    categoryLabel: ENQUIRY_CATEGORY_META[seed.category].label,
    subject: seed.subject,
    receivedLabel: seed.receivedLabel,
    receivedAgeMinutes: seed.receivedAgeMinutes,
    status: seed.status,
    approximateGuests: seed.approximateGuests,
    isSyntheticDemo: true as const,
  })).sort((a, b) => {
    const statusDiff =
      ENQUIRY_STATUS_PRIORITY[a.status] - ENQUIRY_STATUS_PRIORITY[b.status];
    if (statusDiff !== 0) return statusDiff;
    const ageDiff = a.receivedAgeMinutes - b.receivedAgeMinutes;
    if (ageDiff !== 0) return ageDiff;
    return a.referenceCode.localeCompare(b.referenceCode);
  });
}

export function deriveOperationalMetrics(
  menuSummary: DashboardMenuSummary,
  reservationQueue: readonly DashboardReservationSummary[],
  enquiryInbox: readonly DashboardEnquirySummary[]
): DashboardOperationalMetrics {
  const pendingReservations = reservationQueue.filter((r) => r.status === 'pending');
  const confirmedReservations = reservationQueue.filter((r) => r.status === 'confirmed');
  const upcomingReservationGuestsCount = [
    ...pendingReservations,
    ...confirmedReservations,
  ].reduce((sum, item) => sum + item.guestCount, 0);

  const newEnquiries = enquiryInbox.filter((e) => e.status === 'new');
  const inProgressEnquiries = enquiryInbox.filter((e) => e.status === 'in_progress');
  const openEventEnquiriesCount = enquiryInbox.filter(
    (e) =>
      (e.status === 'new' || e.status === 'in_progress') &&
      ENQUIRY_CATEGORY_META[e.category].isEventRelated
  ).length;

  return {
    totalMenuItems: menuSummary.totalItems,
    availableMenuItems: menuSummary.availableItems,
    unavailableMenuItems: menuSummary.unavailableItems,
    visibleMenuCategories: menuSummary.visibleCategoriesCount,
    pendingReservationsCount: pendingReservations.length,
    confirmedReservationsCount: confirmedReservations.length,
    upcomingReservationGuestsCount,
    totalDemoReservations: reservationQueue.length,
    newEnquiriesCount: newEnquiries.length,
    inProgressEnquiriesCount: inProgressEnquiries.length,
    openEventEnquiriesCount,
    totalDemoEnquiries: enquiryInbox.length,
  };
}

export function buildWebsiteSummary(
  siteContent: RestaurantSiteContent
): DashboardWebsiteSummary {
  const basePath = `/s/${siteContent.identity.slug}`;
  return {
    businessName: siteContent.identity.name,
    concept: siteContent.identity.concept,
    publicSitePath: basePath,
    indexingPolicy: siteContent.identity.isDemo ? 'noindex, nofollow' : 'index, follow',
    domainStatusLabel: 'Demonstration Preview — No Custom Live Domain Connected',
    surfaces: [
      {
        key: 'home',
        label: 'Brand Homepage',
        href: basePath,
        statusLabel: 'Active Preview',
        isAvailable: true,
      },
      {
        key: 'menu',
        label: 'Interactive Digital Menu',
        href: `${basePath}/menu`,
        statusLabel: 'Active Preview',
        isAvailable: true,
      },
      {
        key: 'gallery',
        label: 'Editorial Gallery & Lightbox',
        href: `${basePath}/gallery`,
        statusLabel: 'Active Preview',
        isAvailable: true,
      },
      {
        key: 'reservations',
        label: 'Table Reservation Requests',
        href: `${basePath}/reservations`,
        statusLabel: 'Demo Validation Only',
        isAvailable: true,
      },
      {
        key: 'contact',
        label: 'Contact & Private Enquiries',
        href: `${basePath}/contact`,
        statusLabel: 'Demo Validation Only',
        isAvailable: true,
      },
      {
        key: 'credits',
        label: 'Public Photography Credits',
        href: `${basePath}/credits`,
        statusLabel: 'Active Attribution',
        isAvailable: true,
      },
    ],
  };
}

/**
 * Derives operational activity entries strictly from synthetic queue items and
 * current catalog availability (no invented website traffic or revenue figures).
 */
export function buildRecentActivity(
  menuSummary: DashboardMenuSummary,
  reservationQueue: readonly DashboardReservationSummary[],
  enquiryInbox: readonly DashboardEnquirySummary[]
): readonly DashboardActivityRecord[] {
  const entries: DashboardActivityRecord[] = [];

  for (const res of reservationQueue.slice(0, 2)) {
    const occasionNote = res.occasion
      ? ` · ${RESERVATION_OCCASION_LABELS[res.occasion]}`
      : '';
    entries.push({
      id: `act-${res.id}`,
      kind: 'reservation',
      title: `${res.referenceCode} — ${res.guestName}`,
      detail: `${res.guestCount} guests requested for ${res.formattedTime}${occasionNote} (synthetic sample)`,
      timestampLabel: res.receivedLabel,
      badgeLabel: RESERVATION_STATUS_LABELS[res.status],
      badgeVariant: res.status === 'pending' ? 'warning' : 'success',
    });
  }

  for (const enq of enquiryInbox.slice(0, 2)) {
    entries.push({
      id: `act-${enq.id}`,
      kind: 'enquiry',
      title: `${enq.referenceCode} — ${enq.categoryLabel}`,
      detail: enq.subject,
      timestampLabel: enq.receivedLabel,
      badgeLabel: ENQUIRY_STATUS_LABELS[enq.status],
      badgeVariant: enq.status === 'new' ? 'info' : 'neutral',
    });
  }

  if (menuSummary.unavailableItems > 0) {
    entries.push({
      id: 'act-menu-availability',
      kind: 'menu',
      title: `${menuSummary.unavailableItems} dishes unavailable in catalog`,
      detail: menuSummary.unavailableItemNames.join(' · '),
      timestampLabel: 'Canonical Menu State',
      badgeLabel: 'Catalog Flag',
      badgeVariant: 'neutral',
    });
  }

  return entries;
}
