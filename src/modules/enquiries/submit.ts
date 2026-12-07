import { createEphemeralDemoReference } from '@/lib/demo-reference';
import { formatRestaurantDateDisplay } from '@/modules/reservations/timezone';
import { validateEnquiryRequest } from './schema';
import {
  ENQUIRY_CATEGORY_META,
  type EnquirySubmissionResult,
  type RestaurantEnquiryConfig,
} from './types';

export interface SubmitDemoEnquiryOptions {
  now?: Date;
  simulateLatencyMs?: number;
}

/**
 * Demonstration-only customer enquiry submission adapter.
 * Validates input using Zod schemas without network delivery, emails, SMS,
 * analytics tracking, or persistent storage.
 */
export async function submitDemoEnquiryRequest(
  rawInput: unknown,
  businessName: string,
  config: RestaurantEnquiryConfig,
  options: SubmitDemoEnquiryOptions = {}
): Promise<EnquirySubmissionResult> {
  const { now = new Date(), simulateLatencyMs = 240 } = options;

  if (simulateLatencyMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, simulateLatencyMs));
  }

  const validation = validateEnquiryRequest(rawInput, config, now);
  if (!validation.success) {
    return {
      status: 'validation_error',
      isDemonstration: true,
      fieldErrors: validation.fieldErrors,
      message:
        validation.formError ??
        'Please correct the highlighted fields to preview this enquiry.',
    };
  }

  const data = validation.data;
  const contactParts = [data.senderPhone, data.senderEmail].filter(Boolean);

  return {
    status: 'demonstration_validated',
    isDemonstration: true,
    summary: {
      businessName,
      referenceCode: createEphemeralDemoReference('DEMO-ENQ'),
      categoryLabel: ENQUIRY_CATEGORY_META[data.category].label,
      senderName: data.senderName,
      contactSummary: contactParts.join(' · '),
      subject: data.subject,
      messageExcerpt:
        data.message.length > 180 ? `${data.message.slice(0, 177)}...` : data.message,
      formattedEventDate: data.eventDate
        ? formatRestaurantDateDisplay(data.eventDate, config.timezone)
        : undefined,
      approximateGuests: data.approximateGuests,
    },
    message: 'Demonstration enquiry validated (no message was sent).',
    disclaimer:
      'No email, SMS, or WhatsApp message was transmitted, no restaurant staff received this submission, and none of the entered details were stored.',
  };
}
