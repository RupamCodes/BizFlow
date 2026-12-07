import { describe, expect, it } from 'vitest';
import {
  getDashboardOverview,
  getDashboardSectionPreview,
} from '@/modules/dashboard/queries';
import { resolveDashboardWorkspace } from '@/modules/dashboard/workspace';
import { getRestaurantMenu } from '@/modules/menu/queries';
import { getRestaurantReservationConfig } from '@/modules/reservations/config';
import { getIsoDateWeekday } from '@/modules/reservations/timezone';

// Monday afternoon IST (2026-12-07 is Monday — restaurant closed day)
const MONDAY_IST_NOW = new Date('2026-12-07T06:00:00Z');
// Crosses UTC midnight: 2026-12-08T19:00:00Z === 2026-12-09 00:30 IST (Wednesday)
const UTC_CROSSOVER_IST_NOW = new Date('2026-12-08T19:00:00Z');

describe('dashboard workspace resolution', () => {
  it('resolves valid demonstration workspace context cleanly without claiming auth', () => {
    const workspace = resolveDashboardWorkspace('saffron-and-salt');
    expect(workspace).not.toBeNull();
    if (!workspace) return;

    expect(workspace.businessName).toBe('Saffron & Salt');
    expect(workspace.timezone).toBe('Asia/Kolkata');
    expect(workspace.currency).toBe('INR');
    expect(workspace.publicSitePath).toBe('/s/saffron-and-salt');
    expect(workspace.isDemonstrationWorkspace).toBe(true);
    expect(workspace.account.isAuthenticated).toBe(false);
    expect(workspace.account.authMode).toBe('demonstration');
  });

  it('returns null for unknown, empty, or malformed workspace slugs', () => {
    expect(resolveDashboardWorkspace('unknown-restaurant')).toBeNull();
    expect(resolveDashboardWorkspace('INVALID_SLUG!')).toBeNull();
    expect(resolveDashboardWorkspace('')).toBeNull();
    expect(getDashboardOverview('unknown-restaurant', MONDAY_IST_NOW)).toBeNull();
    expect(
      getDashboardSectionPreview('menu', 'INVALID_SLUG!', MONDAY_IST_NOW)
    ).toBeNull();
  });
});

describe('dashboard derived metrics, consistency, and sorting', () => {
  it('derives menu summary metrics strictly from canonical menu dataset', () => {
    const overview = getDashboardOverview('saffron-and-salt', MONDAY_IST_NOW);
    const canonicalMenu = getRestaurantMenu('saffron-and-salt');
    expect(overview).not.toBeNull();
    expect(canonicalMenu).not.toBeNull();
    if (!overview || !canonicalMenu) return;

    const { metrics, menuSummary } = overview;
    expect(metrics.totalMenuItems).toBe(canonicalMenu.items.length);
    expect(menuSummary.totalItems).toBe(canonicalMenu.items.length);
    expect(metrics.availableMenuItems + metrics.unavailableMenuItems).toBe(
      metrics.totalMenuItems
    );

    const expectedAvailable = canonicalMenu.items.filter((i) => i.isAvailable).length;
    expect(metrics.availableMenuItems).toBe(expectedAvailable);
    expect(menuSummary.unavailableItemNames.length).toBe(metrics.unavailableMenuItems);

    const categoryTotalSum = menuSummary.categoryBreakdown.reduce(
      (sum, c) => sum + c.totalCount,
      0
    );
    const categoryAvailableSum = menuSummary.categoryBreakdown.reduce(
      (sum, c) => sum + c.availableCount,
      0
    );
    expect(categoryTotalSum).toBe(metrics.totalMenuItems);
    expect(categoryAvailableSum).toBe(metrics.availableMenuItems);
  });

  it('derives reservation and enquiry counts accurately without exposing contact PII', () => {
    const overview = getDashboardOverview('saffron-and-salt', MONDAY_IST_NOW);
    expect(overview).not.toBeNull();
    if (!overview) return;

    const { metrics, reservationQueue, enquiryInbox, recentActivity } = overview;

    const pendingCount = reservationQueue.filter((r) => r.status === 'pending').length;
    const confirmedCount = reservationQueue.filter(
      (r) => r.status === 'confirmed'
    ).length;
    const upcomingGuests = reservationQueue
      .filter((r) => r.status === 'pending' || r.status === 'confirmed')
      .reduce((sum, r) => sum + r.guestCount, 0);

    expect(metrics.totalDemoReservations).toBe(reservationQueue.length);
    expect(metrics.pendingReservationsCount).toBe(pendingCount);
    expect(metrics.confirmedReservationsCount).toBe(confirmedCount);
    expect(metrics.upcomingReservationGuestsCount).toBe(upcomingGuests);
    expect(pendingCount).toBeGreaterThan(0);

    const newCount = enquiryInbox.filter((e) => e.status === 'new').length;
    const inProgressCount = enquiryInbox.filter((e) => e.status === 'in_progress').length;
    expect(metrics.totalDemoEnquiries).toBe(enquiryInbox.length);
    expect(metrics.newEnquiriesCount).toBe(newCount);
    expect(metrics.inProgressEnquiriesCount).toBe(inProgressCount);

    // Overview enquiry summaries should not contain raw phone/email fields
    for (const enquiry of enquiryInbox) {
      expect('senderPhone' in enquiry).toBe(false);
      expect('senderEmail' in enquiry).toBe(false);
    }

    expect(recentActivity.length).toBeGreaterThan(0);
  });

  it('prioritizes pending reservations first and newest new enquiries first', () => {
    const overview = getDashboardOverview('saffron-and-salt', MONDAY_IST_NOW);
    expect(overview).not.toBeNull();
    if (!overview) return;

    const resStatuses = overview.reservationQueue.map((r) => r.status);
    const firstConfirmedIdx = resStatuses.indexOf('confirmed');
    const lastPendingIdx = resStatuses.lastIndexOf('pending');
    const firstCompletedIdx = resStatuses.indexOf('completed');
    expect(lastPendingIdx).toBeLessThan(firstConfirmedIdx);
    expect(firstConfirmedIdx).toBeLessThan(firstCompletedIdx);

    const enqStatuses = overview.enquiryInbox.map((e) => e.status);
    const firstInProgressIdx = enqStatuses.indexOf('in_progress');
    const lastNewIdx = enqStatuses.lastIndexOf('new');
    const firstResolvedIdx = enqStatuses.indexOf('resolved');
    expect(lastNewIdx).toBeLessThan(firstInProgressIdx);
    expect(firstInProgressIdx).toBeLessThan(firstResolvedIdx);
  });

  it('handles business-local Asia/Kolkata dates and skips closed Mondays for relative fixtures', () => {
    const config = getRestaurantReservationConfig('saffron-and-salt');
    const mondayOverview = getDashboardOverview('saffron-and-salt', MONDAY_IST_NOW);
    const crossoverOverview = getDashboardOverview(
      'saffron-and-salt',
      UTC_CROSSOVER_IST_NOW
    );

    expect(config).not.toBeNull();
    expect(mondayOverview).not.toBeNull();
    expect(crossoverOverview).not.toBeNull();
    if (!config || !mondayOverview || !crossoverOverview) return;

    expect(mondayOverview.businessLocalDateIso).toBe('2026-12-07');
    expect(crossoverOverview.businessLocalDateIso).toBe('2026-12-09');
    expect(crossoverOverview.businessLocalDateDisplay).toContain('9 December 2026');

    for (const res of mondayOverview.reservationQueue) {
      const weekday = getIsoDateWeekday(res.requestedDate);
      expect(weekday).not.toBeNull();
      if (weekday !== null) {
        expect(config.closedWeekdays.includes(weekday)).toBe(false);
      }
    }
  });

  it('provides consistent section preview data across unfinished dashboard destinations', () => {
    const keys = ['menu', 'reservations', 'enquiries', 'website', 'settings'] as const;
    for (const key of keys) {
      const preview = getDashboardSectionPreview(key, 'saffron-and-salt', MONDAY_IST_NOW);
      expect(preview).not.toBeNull();
      expect(preview?.sectionKey).toBe(key);
      expect(preview?.currentStats.length).toBeGreaterThanOrEqual(4);
      expect(preview?.plannedCapabilities.length).toBeGreaterThanOrEqual(3);
    }
  });
});
