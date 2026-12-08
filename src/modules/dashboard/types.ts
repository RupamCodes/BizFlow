import type { EnquiryCategory, EnquiryStatus } from '@/modules/enquiries/types';
import type {
  ReservationOccasion,
  ReservationStatus,
} from '@/modules/reservations/types';

export type WorkspaceMembershipRole = 'owner' | 'manager' | 'staff';

export interface WorkspaceAccountContext {
  isAuthenticated: false;
  authMode: 'demonstration';
  displayName: string;
  roleLabel: string;
  intendedRole: WorkspaceMembershipRole;
  sessionNote: string;
}

export interface DashboardWorkspaceContext {
  businessSlug: string;
  businessName: string;
  businessTypeLabel: string;
  city: string;
  neighborhood: string;
  timezone: string;
  timezoneLabel: string;
  currency: 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SGD';
  publicSitePath: string;
  isDemonstrationWorkspace: true;
  account: WorkspaceAccountContext;
}

export interface DashboardReservationSummary {
  id: string;
  referenceCode: string;
  guestName: string;
  requestedDate: string;
  formattedDate: string;
  formattedShortDate: string;
  timeSlot: string;
  formattedTime: string;
  guestCount: number;
  status: ReservationStatus;
  occasion?: ReservationOccasion;
  seatingNote?: string;
  receivedLabel: string;
  isSyntheticDemo: true;
}

export interface DashboardEnquirySummary {
  id: string;
  referenceCode: string;
  senderName: string;
  category: EnquiryCategory;
  categoryLabel: string;
  subject: string;
  receivedLabel: string;
  receivedAgeMinutes: number;
  status: EnquiryStatus;
  approximateGuests?: number;
  isSyntheticDemo: true;
}

export interface DashboardMenuCategoryStat {
  id: string;
  slug: string;
  name: string;
  isVisible: boolean;
  totalCount: number;
  availableCount: number;
  unavailableCount: number;
}

export interface DashboardMenuSummary {
  totalItems: number;
  availableItems: number;
  unavailableItems: number;
  visibleCategoriesCount: number;
  totalCategoriesCount: number;
  featuredItemsCount: number;
  unavailableItemNames: readonly string[];
  categoryBreakdown: readonly DashboardMenuCategoryStat[];
}

export interface DashboardWebsiteSurfaceItem {
  key: 'home' | 'menu' | 'gallery' | 'reservations' | 'contact' | 'credits';
  label: string;
  href: string;
  statusLabel: string;
  isAvailable: boolean;
}

export interface DashboardWebsiteSummary {
  businessName: string;
  concept: string;
  publicSitePath: string;
  indexingPolicy: string;
  domainStatusLabel: string;
  surfaces: readonly DashboardWebsiteSurfaceItem[];
}

export interface DashboardOperationalMetrics {
  totalMenuItems: number;
  availableMenuItems: number;
  unavailableMenuItems: number;
  visibleMenuCategories: number;
  pendingReservationsCount: number;
  confirmedReservationsCount: number;
  upcomingReservationGuestsCount: number;
  totalDemoReservations: number;
  newEnquiriesCount: number;
  inProgressEnquiriesCount: number;
  openEventEnquiriesCount: number;
  totalDemoEnquiries: number;
}

export interface DashboardActivityRecord {
  id: string;
  kind: 'reservation' | 'enquiry' | 'menu';
  title: string;
  detail: string;
  timestampLabel: string;
  badgeLabel: string;
  badgeVariant: 'warning' | 'success' | 'info' | 'neutral';
}

export interface DashboardOverviewData {
  workspace: DashboardWorkspaceContext;
  businessLocalDateIso: string;
  businessLocalDateDisplay: string;
  metrics: DashboardOperationalMetrics;
  menuSummary: DashboardMenuSummary;
  reservationQueue: readonly DashboardReservationSummary[];
  enquiryInbox: readonly DashboardEnquirySummary[];
  websiteSummary: DashboardWebsiteSummary;
  recentActivity: readonly DashboardActivityRecord[];
  disclaimer: string;
}

export type DashboardPreviewSectionKey =
  'menu' | 'reservations' | 'enquiries' | 'website' | 'settings';

export interface DashboardPreviewStat {
  label: string;
  value: string | number;
  note?: string;
}

export interface DashboardPreviewPageData {
  workspace: DashboardWorkspaceContext;
  sectionKey: DashboardPreviewSectionKey;
  title: string;
  plannedPhase: string;
  description: string;
  statusNote: string;
  plannedCapabilities: readonly string[];
  currentStats: readonly DashboardPreviewStat[];
  publicAction?: {
    label: string;
    href: string;
  };
}
