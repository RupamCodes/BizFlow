export type ReservationStatus =
  'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';

export const RESERVATION_STATUS_LABELS: Readonly<Record<ReservationStatus, string>> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
  completed: 'Completed',
};

export type ReservationOccasion =
  'casual' | 'birthday' | 'anniversary' | 'business' | 'other';

export const RESERVATION_OCCASION_ORDER: readonly ReservationOccasion[] = [
  'casual',
  'birthday',
  'anniversary',
  'business',
  'other',
];

export const RESERVATION_OCCASION_LABELS: Readonly<Record<ReservationOccasion, string>> =
  {
    casual: 'Casual Dining',
    birthday: 'Birthday',
    anniversary: 'Anniversary',
    business: 'Business Gathering',
    other: 'Other',
  };

export type ServicePeriodId = 'morning-coffee-tiffin' | 'breakfast' | 'brunch' | 'lunch' | 'afternoon' | 'dinner' | 'late-night' | 'custom';

export interface ServicePeriod {
  id: ServicePeriodId;
  label: string;
  /** Inclusive start time in minutes since midnight (restaurant local timezone) */
  startMinutes: number;
  /** Inclusive last-seating cutoff in minutes since midnight */
  endMinutes: number;
  /** Slot step in minutes */
  intervalMinutes: number;
  /** Weekdays where this service period runs (0 = Sun .. 6 = Sat) */
  daysOfWeek: readonly number[];
  note?: string;
}

export interface TimeSlotOption {
  value: string;
  label: string;
  periodId: ServicePeriodId;
  periodLabel: string;
  isAvailable: boolean;
  unavailableReason?: string;
}

export interface RestaurantReservationConfig {
  businessSlug: string;
  timezone: string;
  timezoneLabel: string;
  minGuests: number;
  maxGuests: number;
  largeGroupThreshold: number;
  advanceBookingDays: number;
  sameDayLeadMinutes: number;
  closedWeekdays: readonly number[];
  closureReasons: Readonly<Record<number, string>>;
  servicePeriods: readonly ServicePeriod[];
  walkInNote: string;
  integrationMode: 'demo' | 'email' | 'webhook' | 'api' | 'widget';
  webhookUrl?: string;
}

export interface ReservationRequestInput {
  businessSlug: string;
  requestedDate: string;
  timeSlot: string;
  guestCount: number;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  occasion?: ReservationOccasion;
  specialRequests?: string;
}

export interface ReservationRequestRecord extends ReservationRequestInput {
  id: string;
  referenceCode: string;
  status: ReservationStatus;
  timezone: string;
  createdAtIso: string;
  isDemonstration: true;
}

export type ReservationFieldErrors = Partial<
  Record<keyof ReservationRequestInput, string>
>;

export type ReservationValidationResult =
  | {
      success: true;
      data: ReservationRequestInput;
    }
  | {
      success: false;
      fieldErrors: ReservationFieldErrors;
      formError?: string;
    };

export interface ReservationSubmissionSummary {
  businessName: string;
  referenceCode: string;
  requestedDate: string;
  formattedDate: string;
  timeSlot: string;
  formattedTime: string;
  timezoneLabel: string;
  guestCount: number;
  guestName: string;
  occasionLabel?: string;
  specialRequests?: string;
}

export type ReservationSubmissionResult =
  | {
      status: 'demonstration_validated';
      isDemonstration: true;
      summary: ReservationSubmissionSummary;
      message: string;
      disclaimer: string;
    }
  | {
      status: 'validation_error';
      isDemonstration: true;
      fieldErrors: ReservationFieldErrors;
      message: string;
    };
