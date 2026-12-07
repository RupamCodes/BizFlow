import { describe, expect, it } from 'vitest';
import { getRestaurantEnquiryConfig } from '@/modules/enquiries/config';
import {
  parseEnquiryCategoryParam,
  validateEnquiryRequest,
} from '@/modules/enquiries/schema';
import { submitDemoEnquiryRequest } from '@/modules/enquiries/submit';

const TUE_MORNING_NOW = new Date('2026-12-08T04:00:00Z'); // 2026-12-08 09:30 IST

describe('enquiry configuration & category query handling', () => {
  it('resolves enquiry configuration for saffron-and-salt and null for unknown slugs', () => {
    const config = getRestaurantEnquiryConfig('saffron-and-salt');
    expect(config).not.toBeNull();
    expect(config?.timezone).toBe('Asia/Kolkata');
    expect(getRestaurantEnquiryConfig('unknown-slug')).toBeNull();
    expect(getRestaurantEnquiryConfig('INVALID!')).toBeNull();
  });

  it('validates and normalizes enquiry category URL parameters safely', () => {
    expect(parseEnquiryCategoryParam(undefined)).toEqual({
      category: 'general',
      wasInvalid: false,
    });
    expect(parseEnquiryCategoryParam('private-dining')).toEqual({
      category: 'private-dining',
      wasInvalid: false,
    });
    expect(parseEnquiryCategoryParam('LARGE-GROUP')).toEqual({
      category: 'large-group',
      wasInvalid: false,
    });
    expect(parseEnquiryCategoryParam('nonexistent-topic')).toEqual({
      category: 'general',
      wasInvalid: true,
    });
    expect(parseEnquiryCategoryParam(['general', 'private-dining'])).toEqual({
      category: 'general',
      wasInvalid: true,
    });
  });
});

describe('customer enquiry validation & demonstration submission', () => {
  it('requires at least one valid contact method while accepting phone-only or email-only', () => {
    const config = getRestaurantEnquiryConfig('saffron-and-salt');
    expect(config).not.toBeNull();
    if (!config) return;

    const missingContact = validateEnquiryRequest(
      {
        businessSlug: 'saffron-and-salt',
        senderName: 'Rohan Kulkarni',
        senderPhone: '',
        senderEmail: '',
        category: 'general',
        subject: 'Filter coffee beans inquiry',
        message: 'Do you offer whole roasted Estate beans in 250g packs at the counter?',
      },
      config,
      TUE_MORNING_NOW
    );
    expect(missingContact.success).toBe(false);
    if (!missingContact.success) {
      expect(missingContact.fieldErrors.contact).toBeTruthy();
    }

    // Email only succeeds
    const emailOnly = validateEnquiryRequest(
      {
        businessSlug: 'saffron-and-salt',
        senderName: 'Rohan Kulkarni',
        senderPhone: '',
        senderEmail: 'guest@example.com',
        category: 'general',
        subject: 'Filter coffee beans inquiry',
        message: 'Do you offer whole roasted Estate beans in 250g packs at the counter?',
      },
      config,
      TUE_MORNING_NOW
    );
    expect(emailOnly.success).toBe(true);

    // Phone only succeeds
    const phoneOnly = validateEnquiryRequest(
      {
        businessSlug: 'saffron-and-salt',
        senderName: 'Rohan Kulkarni',
        senderPhone: '+91 80 0000 0000',
        senderEmail: '',
        category: 'general',
        subject: 'Filter coffee beans inquiry',
        message: 'Do you offer whole roasted Estate beans in 250g packs at the counter?',
      },
      config,
      TUE_MORNING_NOW
    );
    expect(phoneOnly.success).toBe(true);
  });

  it('rejects short/long messages, bad categories, invalid phone/email format, and manipulated slugs', () => {
    const config = getRestaurantEnquiryConfig('saffron-and-salt');
    expect(config).not.toBeNull();
    if (!config) return;

    const bad = validateEnquiryRequest(
      {
        businessSlug: 'wrong-tenant',
        senderName: 'X',
        senderPhone: 'abc',
        senderEmail: 'bad-email',
        category: 'manipulated-category',
        subject: 'Hi',
        message: 'Too short',
      },
      config,
      TUE_MORNING_NOW
    );

    expect(bad.success).toBe(false);
    if (!bad.success) {
      expect(bad.fieldErrors.businessSlug).toBeTruthy();
      expect(bad.fieldErrors.senderName).toBeTruthy();
      expect(bad.fieldErrors.senderPhone).toBeTruthy();
      expect(bad.fieldErrors.senderEmail).toBeTruthy();
      expect(bad.fieldErrors.category).toBeTruthy();
      expect(bad.fieldErrors.subject).toBeTruthy();
      expect(bad.fieldErrors.message).toBeTruthy();
    }

    // Completely empty enquiry reports all missing required fields + missing contact together
    const allEmpty = validateEnquiryRequest(
      {
        businessSlug: 'saffron-and-salt',
        senderName: '',
        senderPhone: '',
        senderEmail: '',
        category: 'general',
        subject: '',
        message: '',
      },
      config,
      TUE_MORNING_NOW
    );
    expect(allEmpty.success).toBe(false);
    if (!allEmpty.success) {
      expect(allEmpty.fieldErrors.senderName).toBeTruthy();
      expect(allEmpty.fieldErrors.contact).toBeTruthy();
      expect(allEmpty.fieldErrors.subject).toBeTruthy();
      expect(allEmpty.fieldErrors.message).toBeTruthy();
    }

    const tooLongMessage = validateEnquiryRequest(
      {
        businessSlug: 'saffron-and-salt',
        senderName: 'Rohan Kulkarni',
        senderEmail: 'guest@example.com',
        category: 'feedback',
        subject: 'Extended dining note',
        message: 'm'.repeat(1501),
      },
      config,
      TUE_MORNING_NOW
    );
    expect(tooLongMessage.success).toBe(false);
    if (!tooLongMessage.success) {
      expect(tooLongMessage.fieldErrors.message).toBeTruthy();
    }
  });

  it('validates conditional event fields for event categories and returns demonstration confirmation', async () => {
    const config = getRestaurantEnquiryConfig('saffron-and-salt');
    expect(config).not.toBeNull();
    if (!config) return;

    // Invalid past event date & guest count for private-dining
    const badEvent = validateEnquiryRequest(
      {
        businessSlug: 'saffron-and-salt',
        senderName: 'Priya Subramanian',
        senderEmail: 'guest@example.com',
        category: 'private-dining',
        subject: 'Team celebration dinner',
        message: 'We would love to enquire about a courtyard buyout for our studio.',
        eventDate: '2026-12-01',
        approximateGuests: '250',
      },
      config,
      TUE_MORNING_NOW
    );
    expect(badEvent.success).toBe(false);
    if (!badEvent.success) {
      expect(badEvent.fieldErrors.eventDate).toBeTruthy();
      expect(badEvent.fieldErrors.approximateGuests).toBeTruthy();
    }

    // Valid event enquiry demonstration submission
    const res = await submitDemoEnquiryRequest(
      {
        businessSlug: 'saffron-and-salt',
        senderName: 'Priya Subramanian',
        senderPhone: '+91 80 0000 0000',
        senderEmail: 'guest@example.com',
        category: 'private-dining',
        subject: 'Courtyard team dinner for 18',
        message:
          'Looking to host a regional tasting dinner with vegetarian and Jain menu adaptations.',
        eventDate: '2026-12-20',
        approximateGuests: 18,
      },
      'Saffron & Salt',
      config,
      { now: TUE_MORNING_NOW, simulateLatencyMs: 0 }
    );

    expect(res.status).toBe('demonstration_validated');
    if (res.status !== 'demonstration_validated') return;
    expect(res.isDemonstration).toBe(true);
    expect(res.summary.referenceCode).toMatch(/^DEMO-ENQ-/);
    expect(res.summary.categoryLabel).toBe('Private Dining');
    expect(res.summary.approximateGuests).toBe(18);
    expect(res.summary.formattedEventDate).toContain('20 December 2026');
    expect(res.disclaimer.toLowerCase()).toContain('no email');
  });
});
