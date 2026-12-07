export type EnquiryStatus = 'new' | 'in_progress' | 'resolved' | 'archived';

export const ENQUIRY_STATUS_LABELS: Readonly<Record<EnquiryStatus, string>> = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  archived: 'Archived',
};

export type EnquiryCategory =
  | 'general'
  | 'private-dining'
  | 'celebration'
  | 'corporate'
  | 'large-group'
  | 'feedback'
  | 'other';

export const ENQUIRY_CATEGORY_ORDER: readonly EnquiryCategory[] = [
  'general',
  'private-dining',
  'celebration',
  'corporate',
  'large-group',
  'feedback',
  'other',
];

export interface EnquiryCategoryMeta {
  key: EnquiryCategory;
  label: string;
  description: string;
  isEventRelated: boolean;
  subjectPlaceholder: string;
}

export const ENQUIRY_CATEGORY_META: Readonly<
  Record<EnquiryCategory, EnquiryCategoryMeta>
> = {
  general: {
    key: 'general',
    label: 'General Enquiry',
    description:
      'Questions about daily dining hours, allergen notes, or coffee counter seating.',
    isEventRelated: false,
    subjectPlaceholder: 'Evening seating or dietary query',
  },
  'private-dining': {
    key: 'private-dining',
    label: 'Private Dining',
    description:
      'Curated Courtyard Dining Room formats for intimate buyouts or hosted dinners.',
    isEventRelated: true,
    subjectPlaceholder: 'Semi-private courtyard dinner enquiry',
  },
  celebration: {
    key: 'celebration',
    label: 'Birthday or Celebration',
    description: 'Family milestones, anniversaries, and custom tasting menu requests.',
    isEventRelated: true,
    subjectPlaceholder: 'Birthday dinner for friends and family',
  },
  corporate: {
    key: 'corporate',
    label: 'Corporate Gathering',
    description: 'Team lunches, visiting guest dinners, or quiet coffee bar meetings.',
    isEventRelated: true,
    subjectPlaceholder: 'Team lunch seating and set menu request',
  },
  'large-group': {
    key: 'large-group',
    label: 'Large Group Reservation',
    description: 'Table requests for 9 or more guests tailored by the dining room host.',
    isEventRelated: true,
    subjectPlaceholder: 'Group dining request for 10+ guests',
  },
  feedback: {
    key: 'feedback',
    label: 'Customer Feedback',
    description: 'Notes about a visit, dishes tasted, or coffee counter service.',
    isEventRelated: false,
    subjectPlaceholder: 'Note regarding an afternoon visit',
  },
  other: {
    key: 'other',
    label: 'Other',
    description:
      'Press, estate coffee collaborations, or topics outside standard enquiries.',
    isEventRelated: false,
    subjectPlaceholder: 'Hospitality inquiry details',
  },
};

export interface RestaurantEnquiryConfig {
  businessSlug: string;
  timezone: string;
  timezoneLabel: string;
  minEventGuests: number;
  maxEventGuests: number;
  eventHorizonDays: number;
  privateDiningHighlights: readonly string[];
}

export interface EnquiryInput {
  businessSlug: string;
  senderName: string;
  senderPhone?: string;
  senderEmail?: string;
  category: EnquiryCategory;
  subject: string;
  message: string;
  eventDate?: string;
  approximateGuests?: number;
}

export interface EnquiryRecord extends EnquiryInput {
  id: string;
  referenceCode: string;
  status: EnquiryStatus;
  createdAtIso: string;
  isDemonstration: true;
}

export type EnquiryFieldErrors = Partial<Record<keyof EnquiryInput | 'contact', string>>;

export type EnquiryValidationResult =
  | {
      success: true;
      data: EnquiryInput;
    }
  | {
      success: false;
      fieldErrors: EnquiryFieldErrors;
      formError?: string;
    };

export interface EnquirySubmissionSummary {
  businessName: string;
  referenceCode: string;
  categoryLabel: string;
  senderName: string;
  contactSummary: string;
  subject: string;
  messageExcerpt: string;
  formattedEventDate?: string;
  approximateGuests?: number;
}

export type EnquirySubmissionResult =
  | {
      status: 'demonstration_validated';
      isDemonstration: true;
      summary: EnquirySubmissionSummary;
      message: string;
      disclaimer: string;
    }
  | {
      status: 'validation_error';
      isDemonstration: true;
      fieldErrors: EnquiryFieldErrors;
      message: string;
    };
