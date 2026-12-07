import type { RestaurantReservationConfig, TimeSlotOption } from './types';

export interface ZonedDateTimeParts {
  dateStr: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  minutesSinceMidnight: number;
  /** 0 = Sunday .. 6 = Saturday */
  weekday: number;
}

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_24_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Extracts year, month, day, hour, minute, and weekday strictly in the restaurant's
 * configured IANA timezone (default Asia/Kolkata), completely independent of the
 * visitor's browser or OS timezone.
 */
export function getZonedDateTimeParts(now: Date, timeZone: string): ZonedDateTimeParts {
  const safeNow = Number.isNaN(now.getTime()) ? new Date() : now;

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(safeNow);
  const byType = new Map(parts.map((p) => [p.type, p.value]));

  const year = Number(byType.get('year'));
  const month = Number(byType.get('month'));
  const day = Number(byType.get('day'));
  const rawHour = Number(byType.get('hour'));
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(byType.get('minute'));

  const dateStr = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

  return {
    dateStr,
    year,
    month,
    day,
    hour,
    minute,
    minutesSinceMidnight: hour * 60 + minute,
    weekday,
  };
}

/**
 * Parses a strict YYYY-MM-DD calendar date and rejects non-existent dates (e.g., Feb 30).
 */
export function parseIsoDateStrict(
  dateStr: string
): { year: number; month: number; day: number } | null {
  const match = ISO_DATE_PATTERN.exec(dateStr.trim());
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

export function addDaysToIsoDate(dateStr: string, days: number): string {
  const parsed = parseIsoDateStrict(dateStr);
  if (!parsed) {
    throw new RangeError(`Invalid ISO date string: ${dateStr}`);
  }

  const utc = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day + days));
  const y = String(utc.getUTCFullYear()).padStart(4, '0');
  const m = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utc.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getIsoDateWeekday(dateStr: string): number | null {
  const parsed = parseIsoDateStrict(dateStr);
  if (!parsed) {
    return null;
  }
  return new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)).getUTCDay();
}

export function parseTime24Minutes(hhmm: string): number | null {
  const match = TIME_24_PATTERN.exec(hhmm.trim());
  if (!match) {
    return null;
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatMinutesTo24(totalMinutes: number): string {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime24To12(hhmm: string): string {
  const mins = parseTime24Minutes(hhmm);
  if (mins === null) {
    return hhmm;
  }
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatRestaurantDateDisplay(dateStr: string, timeZone: string): string {
  const parsed = parseIsoDateStrict(dateStr);
  if (!parsed) {
    return dateStr;
  }

  // Format mid-day UTC timestamp anchored to the restaurant calendar date so TZ shifts never move the day
  const noonUtc = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(noonUtc);
}

export function formatShortRestaurantDateDisplay(
  dateStr: string,
  timeZone: string
): string {
  const parsed = parseIsoDateStrict(dateStr);
  if (!parsed) {
    return dateStr;
  }

  const noonUtc = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(noonUtc);
}

export interface DateBookingAvailability {
  isValidFormat: boolean;
  isAvailable: boolean;
  minDate: string;
  maxDate: string;
  reason?: string;
}

export function getDateBookingAvailability(
  dateStr: string,
  config: RestaurantReservationConfig,
  now: Date = new Date()
): DateBookingAvailability {
  const todayParts = getZonedDateTimeParts(now, config.timezone);
  const minDate = todayParts.dateStr;
  const maxDate = addDaysToIsoDate(minDate, config.advanceBookingDays);

  const parsed = parseIsoDateStrict(dateStr);
  if (!parsed) {
    return {
      isValidFormat: false,
      isAvailable: false,
      minDate,
      maxDate,
      reason: 'Please select a valid dining date.',
    };
  }

  if (dateStr < minDate) {
    return {
      isValidFormat: true,
      isAvailable: false,
      minDate,
      maxDate,
      reason: 'Past dining dates cannot be requested.',
    };
  }

  if (dateStr > maxDate) {
    return {
      isValidFormat: true,
      isAvailable: false,
      minDate,
      maxDate,
      reason: `Table requests open up to ${config.advanceBookingDays} days ahead.`,
    };
  }

  const weekday = getIsoDateWeekday(dateStr);
  if (weekday === null || config.closedWeekdays.includes(weekday)) {
    return {
      isValidFormat: true,
      isAvailable: false,
      minDate,
      maxDate,
      reason:
        (weekday !== null ? config.closureReasons[weekday] : undefined) ??
        'The dining room is closed on this day.',
    };
  }

  const slots = getTimeSlotsForDate(dateStr, config, now);
  if (!slots.some((slot) => slot.isAvailable)) {
    return {
      isValidFormat: true,
      isAvailable: false,
      minDate,
      maxDate,
      reason:
        dateStr === minDate
          ? 'All request windows for today have passed in IST. Please select an upcoming date.'
          : 'No request slots are configured for this date.',
    };
  }

  return {
    isValidFormat: true,
    isAvailable: true,
    minDate,
    maxDate,
  };
}

/**
 * Generates configured seating request slots for a specific calendar date in restaurant
 * local timezone, rejecting closed weekdays and marking passed same-day slots unavailable.
 */
export function getTimeSlotsForDate(
  dateStr: string,
  config: RestaurantReservationConfig,
  now: Date = new Date()
): readonly TimeSlotOption[] {
  const weekday = getIsoDateWeekday(dateStr);
  if (weekday === null || config.closedWeekdays.includes(weekday)) {
    return [];
  }

  const todayParts = getZonedDateTimeParts(now, config.timezone);
  const minDate = todayParts.dateStr;
  const maxDate = addDaysToIsoDate(minDate, config.advanceBookingDays);
  if (dateStr < minDate || dateStr > maxDate) {
    return [];
  }

  const isToday = dateStr === todayParts.dateStr;
  const minBookableMinutes = todayParts.minutesSinceMidnight + config.sameDayLeadMinutes;

  const activePeriods = config.servicePeriods.filter((period) =>
    period.daysOfWeek.includes(weekday)
  );

  const slots: TimeSlotOption[] = [];
  const seenValues = new Set<string>();

  for (const period of activePeriods) {
    for (
      let mins = period.startMinutes;
      mins <= period.endMinutes;
      mins += period.intervalMinutes
    ) {
      const value = formatMinutesTo24(mins);
      if (seenValues.has(value)) continue;
      seenValues.add(value);

      const isPastSameDay = isToday && mins < minBookableMinutes;
      slots.push({
        value,
        label: formatTime24To12(value),
        periodId: period.id,
        periodLabel: period.label,
        isAvailable: !isPastSameDay,
        unavailableReason: isPastSameDay
          ? `Requires at least ${config.sameDayLeadMinutes} minutes notice today (${config.timezoneLabel}).`
          : undefined,
      });
    }
  }

  return slots;
}

/**
 * Returns the earliest selectable open date (with at least one open slot) starting today.
 */
export function findFirstOpenReservationDate(
  config: RestaurantReservationConfig,
  now: Date = new Date()
): string {
  const todayStr = getZonedDateTimeParts(now, config.timezone).dateStr;

  for (let offset = 0; offset <= config.advanceBookingDays; offset += 1) {
    const candidate = addDaysToIsoDate(todayStr, offset);
    const availability = getDateBookingAvailability(candidate, config, now);
    if (availability.isAvailable) {
      return candidate;
    }
  }

  return todayStr;
}
