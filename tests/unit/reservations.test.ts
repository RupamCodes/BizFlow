import { describe, expect, it } from 'vitest';
import { getRestaurantReservationConfig } from '@/modules/reservations/config';
import {
  parseReservationSearchParams,
  validateReservationRequest,
} from '@/modules/reservations/schema';
import { submitDemoReservationRequest } from '@/modules/reservations/submit';
import {
  addDaysToIsoDate,
  findFirstOpenReservationDate,
  getDateBookingAvailability,
  getTimeSlotsForDate,
  getZonedDateTimeParts,
} from '@/modules/reservations/timezone';

// Controlled fixture: 2026-12-08T04:00:00Z === Tuesday 2026-12-08 09:30 AM IST (Asia/Kolkata)
const TUE_MORNING_NOW = new Date('2026-12-08T04:00:00Z');
// Controlled fixture crossing UTC midnight: 2026-12-08T19:00:00Z === Wednesday 2026-12-09 00:30 AM IST
const UTC_CROSSOVER_NOW = new Date('2026-12-08T19:00:00Z');

describe('reservation config & timezone handling', () => {
  it('resolves tenant reservation config cleanly and returns null for unknown/malformed slugs', () => {
    const config = getRestaurantReservationConfig('saffron-and-salt');
    expect(config).not.toBeNull();
    expect(config?.timezone).toBe('Asia/Kolkata');
    expect(getRestaurantReservationConfig('unknown-restaurant')).toBeNull();
    expect(getRestaurantReservationConfig('BAD_SLUG!')).toBeNull();
  });

  it('computes calendar date and hours strictly in Asia/Kolkata regardless of host timezone', () => {
    const morningParts = getZonedDateTimeParts(TUE_MORNING_NOW, 'Asia/Kolkata');
    expect(morningParts.dateStr).toBe('2026-12-08');
    expect(morningParts.hour).toBe(9);
    expect(morningParts.minute).toBe(30);
    expect(morningParts.weekday).toBe(2); // Tuesday

    const crossoverParts = getZonedDateTimeParts(UTC_CROSSOVER_NOW, 'Asia/Kolkata');
    expect(crossoverParts.dateStr).toBe('2026-12-09');
    expect(crossoverParts.hour).toBe(0);
    expect(crossoverParts.minute).toBe(30);
    expect(crossoverParts.weekday).toBe(3); // Wednesday
  });

  it('marks Monday closures, past dates, and beyond-window dates unavailable', () => {
    const config = getRestaurantReservationConfig('saffron-and-salt');
    expect(config).not.toBeNull();
    if (!config) return;

    // Past date (Monday 2026-12-07 vs Tuesday 2026-12-08 IST)
    const past = getDateBookingAvailability('2026-12-07', config, TUE_MORNING_NOW);
    expect(past.isAvailable).toBe(false);

    // Closed future Monday (2026-12-14 is Monday)
    const monday = getDateBookingAvailability('2026-12-14', config, TUE_MORNING_NOW);
    expect(monday.isAvailable).toBe(false);
    expect(monday.reason).toContain('Monday');
    expect(getTimeSlotsForDate('2026-12-14', config, TUE_MORNING_NOW)).toEqual([]);

    // Beyond 30-day advance booking window
    const tooFar = addDaysToIsoDate('2026-12-08', config.advanceBookingDays + 1);
    const beyond = getDateBookingAvailability(tooFar, config, TUE_MORNING_NOW);
    expect(beyond.isAvailable).toBe(false);

    // Exact advance boundary (+30 days -> 2027-01-07 is Thursday, open)
    const maxAllowed = addDaysToIsoDate('2026-12-08', config.advanceBookingDays);
    expect(
      getDateBookingAvailability(maxAllowed, config, TUE_MORNING_NOW).isAvailable
    ).toBe(true);

    // Non-existent calendar date
    expect(
      getDateBookingAvailability('2026-02-30', config, TUE_MORNING_NOW).isAvailable
    ).toBe(false);

    // Earliest open date when starting on Monday 2026-12-07
    const mondayNow = new Date('2026-12-07T06:00:00Z');
    expect(findFirstOpenReservationDate(config, mondayNow)).toBe('2026-12-08');
  });

  it('prevents past same-day slots within lead time in IST while keeping later slots open', () => {
    const config = getRestaurantReservationConfig('saffron-and-salt');
    expect(config).not.toBeNull();
    if (!config) return;

    // At 09:30 IST with 60-min lead time, slots earlier than 10:30 are disabled
    const slots = getTimeSlotsForDate('2026-12-08', config, TUE_MORNING_NOW);
    const slot0900 = slots.find((s) => s.value === '09:00');
    const slot1000 = slots.find((s) => s.value === '10:00');
    const slot1030 = slots.find((s) => s.value === '10:30');
    const slot1930 = slots.find((s) => s.value === '19:30');

    expect(slot0900?.isAvailable).toBe(false);
    expect(slot1000?.isAvailable).toBe(false);
    expect(slot1030?.isAvailable).toBe(true);
    expect(slot1930?.isAvailable).toBe(true);
  });
});

describe('reservation request validation & demonstration submission', () => {
  it('validates complete requests and produces a demonstration result without persistence', async () => {
    const config = getRestaurantReservationConfig('saffron-and-salt');
    expect(config).not.toBeNull();
    if (!config) return;

    const res = await submitDemoReservationRequest(
      {
        businessSlug: 'saffron-and-salt',
        requestedDate: '2026-12-10',
        timeSlot: '19:30',
        guestCount: 4,
        guestName: 'Devika Menon',
        guestPhone: '+91 80 0000 0000',
        guestEmail: 'guest@example.com',
        occasion: 'anniversary',
        specialRequests: 'Quiet courtyard table if possible.',
      },
      'Saffron & Salt',
      config,
      { now: TUE_MORNING_NOW, simulateLatencyMs: 0 }
    );

    expect(res.status).toBe('demonstration_validated');
    if (res.status !== 'demonstration_validated') return;
    expect(res.isDemonstration).toBe(true);
    expect(res.summary.referenceCode).toMatch(/^DEMO-RES-/);
    expect(res.summary.formattedTime).toBe('07:30 PM');
    expect(res.summary.occasionLabel).toBe('Anniversary');
    expect(res.disclaimer.toLowerCase()).toContain('no table has been reserved');
  });

  it('rejects empty required fields, bad dates, past same-day slots, and out-of-range guests', () => {
    const config = getRestaurantReservationConfig('saffron-and-salt');
    expect(config).not.toBeNull();
    if (!config) return;

    const empty = validateReservationRequest(
      {
        businessSlug: 'saffron-and-salt',
        requestedDate: '',
        timeSlot: '',
        guestCount: '',
        guestName: '',
        guestPhone: '',
      },
      config,
      TUE_MORNING_NOW
    );
    expect(empty.success).toBe(false);
    if (!empty.success) {
      expect(empty.fieldErrors.requestedDate).toBeTruthy();
      expect(empty.fieldErrors.timeSlot).toBeTruthy();
      expect(empty.fieldErrors.guestCount).toBeTruthy();
      expect(empty.fieldErrors.guestName).toBeTruthy();
      expect(empty.fieldErrors.guestPhone).toBeTruthy();
    }

    // Past same-day slot rejected
    const pastSlot = validateReservationRequest(
      {
        businessSlug: 'saffron-and-salt',
        requestedDate: '2026-12-08',
        timeSlot: '09:30',
        guestCount: 2,
        guestName: 'Devika Menon',
        guestPhone: '+91 80 0000 0000',
      },
      config,
      TUE_MORNING_NOW
    );
    expect(pastSlot.success).toBe(false);
    if (!pastSlot.success) {
      expect(pastSlot.fieldErrors.timeSlot).toBeTruthy();
    }

    // Guest count > maxGuests points to Large Group Enquiry
    const largeParty = validateReservationRequest(
      {
        businessSlug: 'saffron-and-salt',
        requestedDate: '2026-12-10',
        timeSlot: '19:30',
        guestCount: 12,
        guestName: 'Devika Menon',
        guestPhone: '+91 80 0000 0000',
      },
      config,
      TUE_MORNING_NOW
    );
    expect(largeParty.success).toBe(false);
    if (!largeParty.success) {
      expect(largeParty.fieldErrors.guestCount).toContain('Large Group Enquiry');
    }
  });

  it('rejects invalid phone, invalid optional email, excessive requests length, and manipulated payloads', () => {
    const config = getRestaurantReservationConfig('saffron-and-salt');
    expect(config).not.toBeNull();
    if (!config) return;

    const invalidContactAndPayload = validateReservationRequest(
      {
        businessSlug: 'tampered-slug',
        requestedDate: '2026-12-10',
        timeSlot: '03:17', // Outside configured service windows
        guestCount: 2.5,
        guestName: 'A',
        guestPhone: '0000000000',
        guestEmail: 'not-an-email',
        occasion: 'vip-backroom',
        specialRequests: 'x'.repeat(401),
      },
      config,
      TUE_MORNING_NOW
    );

    expect(invalidContactAndPayload.success).toBe(false);
    if (!invalidContactAndPayload.success) {
      expect(invalidContactAndPayload.fieldErrors.businessSlug).toBeTruthy();
      expect(invalidContactAndPayload.fieldErrors.timeSlot).toBeTruthy();
      expect(invalidContactAndPayload.fieldErrors.guestCount).toBeTruthy();
      expect(invalidContactAndPayload.fieldErrors.guestName).toBeTruthy();
      expect(invalidContactAndPayload.fieldErrors.guestPhone).toBeTruthy();
      expect(invalidContactAndPayload.fieldErrors.guestEmail).toBeTruthy();
      expect(invalidContactAndPayload.fieldErrors.occasion).toBeTruthy();
      expect(invalidContactAndPayload.fieldErrors.specialRequests).toBeTruthy();
    }

    // Valid international phone with empty optional email succeeds
    const intlPhoneNoEmail = validateReservationRequest(
      {
        businessSlug: 'saffron-and-salt',
        requestedDate: '2026-12-10',
        timeSlot: '19:30',
        guestCount: 2,
        guestName: 'Karthik Rao',
        guestPhone: '+1 415 555 0140',
        guestEmail: '',
      },
      config,
      TUE_MORNING_NOW
    );
    expect(intlPhoneNoEmail.success).toBe(true);
  });

  it('safely handles malformed reservation URL query parameters', () => {
    const config = getRestaurantReservationConfig('saffron-and-salt');
    expect(config).not.toBeNull();
    if (!config) return;

    const malformed = parseReservationSearchParams(
      {
        date: '2026-12-14', // Closed Monday
        guests: '99',
      },
      config,
      TUE_MORNING_NOW
    );
    expect(malformed.requestedDate).toBeUndefined();
    expect(malformed.guestCount).toBeUndefined();
    expect(malformed.notice).toBeTruthy();

    const valid = parseReservationSearchParams(
      {
        date: '2026-12-10',
        guests: '6',
      },
      config,
      TUE_MORNING_NOW
    );
    expect(valid.requestedDate).toBe('2026-12-10');
    expect(valid.guestCount).toBe(6);
    expect(valid.notice).toBeUndefined();
  });
});
