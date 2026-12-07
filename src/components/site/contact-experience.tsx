'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CalendarClock, CheckCircle2, MapPin, Send } from 'lucide-react';
import {
  DemoSubmissionDisclosure,
  DemoSummaryRow,
  FormErrorSummary,
  type FormValidationErrorItem,
} from '@/components/site/demo-form-feedback';
import {
  EditorialContainer,
  EditorialSection,
} from '@/components/site/editorial-container';
import { EditorialGrid } from '@/components/site/editorial-grid';
import { MediaFrame } from '@/components/site/media-frame';
import { RestaurantCta } from '@/components/site/restaurant-cta';
import { Alert } from '@/components/ui/alert';
import { StatusBadge } from '@/components/ui/badge';
import { Divider } from '@/components/ui/divider';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Surface } from '@/components/ui/surface';
import { Textarea } from '@/components/ui/textarea';
import {
  MAX_ENQUIRY_MESSAGE_LENGTH,
  MAX_ENQUIRY_SUBJECT_LENGTH,
} from '@/modules/enquiries/schema';
import { submitDemoEnquiryRequest } from '@/modules/enquiries/submit';
import {
  ENQUIRY_CATEGORY_META,
  ENQUIRY_CATEGORY_ORDER,
  type EnquiryCategory,
  type EnquiryFieldErrors,
  type EnquirySubmissionResult,
  type RestaurantEnquiryConfig,
} from '@/modules/enquiries/types';
import { addDaysToIsoDate, getZonedDateTimeParts } from '@/modules/reservations/timezone';
import type { ContactConfig, MediaItem, OpeningHourRow } from '@/modules/website/types';

export interface ContactExperienceProps {
  businessSlug: string;
  businessName: string;
  neighborhood: string;
  enquiryConfig: RestaurantEnquiryConfig;
  hours: readonly OpeningHourRow[];
  contact: ContactConfig;
  supportingImage: MediaItem;
  initialNowIso: string;
  initialCategory?: EnquiryCategory;
  initialCategoryNotice?: boolean;
}

const FIELD_ID_MAP: Readonly<
  Record<keyof EnquiryFieldErrors, { id: string; label: string }>
> = {
  businessSlug: { id: 'enq-category', label: 'Restaurant' },
  category: { id: 'enq-category', label: 'Enquiry Category' },
  senderName: { id: 'enq-name', label: 'Your Name' },
  senderPhone: { id: 'enq-phone', label: 'Phone Number' },
  senderEmail: { id: 'enq-email', label: 'Email Address' },
  contact: { id: 'enq-phone', label: 'Contact Method' },
  subject: { id: 'enq-subject', label: 'Subject' },
  message: { id: 'enq-message', label: 'Message' },
  eventDate: { id: 'enq-event-date', label: 'Preferred Event Date' },
  approximateGuests: { id: 'enq-event-guests', label: 'Approximate Guests' },
};

export function ContactExperience({
  businessSlug,
  businessName,
  neighborhood,
  enquiryConfig,
  hours,
  contact,
  supportingImage,
  initialNowIso,
  initialCategory = 'general',
  initialCategoryNotice = false,
}: ContactExperienceProps) {
  const referenceNow = React.useMemo(() => new Date(initialNowIso), [initialNowIso]);
  const todayStr = React.useMemo(
    () => getZonedDateTimeParts(referenceNow, enquiryConfig.timezone).dateStr,
    [referenceNow, enquiryConfig.timezone]
  );
  const maxEventDate = React.useMemo(
    () => addDaysToIsoDate(todayStr, enquiryConfig.eventHorizonDays),
    [todayStr, enquiryConfig.eventHorizonDays]
  );

  const [category, setCategory] = React.useState<EnquiryCategory>(initialCategory);
  const [senderName, setSenderName] = React.useState<string>('');
  const [senderPhone, setSenderPhone] = React.useState<string>('');
  const [senderEmail, setSenderEmail] = React.useState<string>('');
  const [subject, setSubject] = React.useState<string>('');
  const [message, setMessage] = React.useState<string>('');
  const [eventDate, setEventDate] = React.useState<string>('');
  const [approximateGuests, setApproximateGuests] = React.useState<string>('');
  const [showCategoryLinkNotice, setShowCategoryLinkNotice] =
    React.useState<boolean>(initialCategoryNotice);

  const [fieldErrors, setFieldErrors] = React.useState<EnquiryFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [submissionResult, setSubmissionResult] = React.useState<Extract<
    EnquirySubmissionResult,
    { status: 'demonstration_validated' }
  > | null>(null);

  const errorSummaryRef = React.useRef<HTMLDivElement | null>(null);
  const confirmationHeadingRef = React.useRef<HTMLHeadingElement | null>(null);
  const nameInputRef = React.useRef<HTMLInputElement | null>(null);

  const categoryMeta = ENQUIRY_CATEGORY_META[category];

  React.useEffect(() => {
    if (submissionResult) {
      confirmationHeadingRef.current?.focus();
    }
  }, [submissionResult]);

  const clearFieldError = (key: keyof EnquiryFieldErrors) => {
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const liveNow = new Date();
      const result = await submitDemoEnquiryRequest(
        {
          businessSlug,
          senderName,
          senderPhone,
          senderEmail,
          category,
          subject,
          message,
          eventDate: categoryMeta.isEventRelated ? eventDate : '',
          approximateGuests: categoryMeta.isEventRelated ? approximateGuests : '',
        },
        businessName,
        enquiryConfig,
        { now: liveNow, simulateLatencyMs: 220 }
      );

      if (result.status === 'validation_error') {
        setFieldErrors(result.fieldErrors);
        window.requestAnimationFrame(() => {
          errorSummaryRef.current?.focus();
        });
        return;
      }

      setFieldErrors({});
      setSubmissionResult(result);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartAnother = () => {
    setSubmissionResult(null);
    setFieldErrors({});
    setCategory(initialCategory);
    setSenderName('');
    setSenderPhone('');
    setSenderEmail('');
    setSubject('');
    setMessage('');
    setEventDate('');
    setApproximateGuests('');
    window.requestAnimationFrame(() => {
      nameInputRef.current?.focus();
    });
  };

  const errorSummaryItems: FormValidationErrorItem[] = Object.entries(fieldErrors)
    .filter((entry): entry is [keyof EnquiryFieldErrors, string] => Boolean(entry[1]))
    .map(([key, errMsg]) => ({
      fieldId: FIELD_ID_MAP[key].id,
      label: FIELD_ID_MAP[key].label,
      message: errMsg,
    }));

  return (
    <main className="restaurant-contact-experience">
      {/* Editorial Header */}
      <EditorialSection
        spacing="sm"
        surface="stone"
        className="restaurant-form-masthead border-b border-[var(--border-hairline)] pt-10 pb-10 sm:pt-14 sm:pb-12"
      >
        <EditorialContainer>
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--accent-primary)] uppercase">
              {businessName} · {neighborhood}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-4xl leading-[1.06] tracking-[var(--tracking-tight)] text-[var(--text-primary)] sm:text-5xl">
              Contact &amp; Private Enquiries
            </h1>
            <p className="text-base leading-relaxed text-[var(--text-secondary)]">
              Reach out regarding private dining buyouts, large party seating (9+ guests),
              dietary accommodations, or general hospitality questions.
            </p>
          </div>
        </EditorialContainer>
      </EditorialSection>

      {/* Main Two-Column Contact Composition */}
      <EditorialSection spacing="md" surface="canvas">
        <EditorialContainer>
          <EditorialGrid columns="asymmetric" className="items-start gap-y-12">
            {/* Guest Enquiry Form Column */}
            <div className="lg:col-span-7">
              <Surface variant="elevated" padding="lg" className="space-y-6">
                <DemoSubmissionDisclosure kind="enquiry" />

                {showCategoryLinkNotice ? (
                  <Alert variant="info" title="Enquiry Link Notice">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span>
                        Unrecognized enquiry category parameter in the link — defaulted to
                        General Enquiry.
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowCategoryLinkNotice(false)}
                        className="cursor-pointer font-medium text-[var(--text-primary)] underline underline-offset-4"
                      >
                        Dismiss
                      </button>
                    </div>
                  </Alert>
                ) : null}

                {submissionResult ? (
                  <div role="status" aria-live="polite" className="space-y-6">
                    <div className="space-y-3 border-b border-[var(--border-hairline)] pb-5">
                      <StatusBadge variant="info" dot>
                        Demonstration Only — Not Delivered
                      </StatusBadge>
                      <h2
                        ref={confirmationHeadingRef}
                        tabIndex={-1}
                        className="flex items-start gap-2.5 font-[family-name:var(--font-display)] text-3xl text-[var(--text-primary)] focus:outline-none"
                      >
                        <CheckCircle2
                          aria-hidden="true"
                          className="mt-1 size-6 shrink-0 text-[var(--accent-secondary)]"
                        />
                        <span>{submissionResult.message}</span>
                      </h2>
                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                        Your enquiry fields passed validation cleanly. Here is a summary
                        of what would be queued for the host desk once a backend is
                        connected.
                      </p>
                    </div>

                    <dl className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                      <DemoSummaryRow
                        label="Demo Reference"
                        value={submissionResult.summary.referenceCode}
                        mono
                      />
                      <DemoSummaryRow
                        label="Category"
                        value={submissionResult.summary.categoryLabel}
                      />
                      <DemoSummaryRow
                        label="From"
                        value={submissionResult.summary.senderName}
                      />
                      <DemoSummaryRow
                        label="Contact Provided"
                        value={submissionResult.summary.contactSummary}
                      />
                      {submissionResult.summary.formattedEventDate ? (
                        <DemoSummaryRow
                          label="Preferred Event Date"
                          value={submissionResult.summary.formattedEventDate}
                        />
                      ) : null}
                      {submissionResult.summary.approximateGuests !== undefined ? (
                        <DemoSummaryRow
                          label="Approximate Guests"
                          value={`${submissionResult.summary.approximateGuests} Guests`}
                        />
                      ) : null}
                      <DemoSummaryRow
                        label="Subject"
                        value={submissionResult.summary.subject}
                      />
                      <DemoSummaryRow
                        label="Message Excerpt"
                        value={submissionResult.summary.messageExcerpt}
                      />
                    </dl>

                    <Alert variant="warning" title="No Message Was Sent or Stored">
                      {submissionResult.disclaimer}
                    </Alert>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <RestaurantCta
                        type="button"
                        tone="primary"
                        onClick={handleStartAnother}
                      >
                        Send Another Demonstration Enquiry
                      </RestaurantCta>
                      <RestaurantCta asChild tone="secondary">
                        <Link href={`/s/${businessSlug}/reservations`}>
                          <span>Request a Table</span>
                          <ArrowRight aria-hidden="true" />
                        </Link>
                      </RestaurantCta>
                    </div>
                  </div>
                ) : (
                  <form noValidate onSubmit={handleSubmit} className="space-y-7">
                    <FormErrorSummary ref={errorSummaryRef} items={errorSummaryItems} />

                    {/* 1. Category & Conditional Event Details */}
                    <div className="space-y-5">
                      <Field
                        id="enq-category"
                        label="Enquiry Category"
                        required
                        error={fieldErrors.category}
                        description={categoryMeta.description}
                      >
                        <Select
                          value={category}
                          onValueChange={(value) => {
                            const next = value as EnquiryCategory;
                            setCategory(next);
                            clearFieldError('category');
                            if (!ENQUIRY_CATEGORY_META[next].isEventRelated) {
                              clearFieldError('eventDate');
                              clearFieldError('approximateGuests');
                            }
                          }}
                        >
                          <SelectTrigger
                            id="enq-category"
                            hasError={Boolean(fieldErrors.category)}
                            aria-describedby={
                              fieldErrors.category
                                ? 'enq-category-error'
                                : 'enq-category-description'
                            }
                            className="min-h-[var(--control-touch)]"
                          >
                            <SelectValue placeholder="Choose an enquiry type" />
                          </SelectTrigger>
                          <SelectContent>
                            {ENQUIRY_CATEGORY_ORDER.map((itemKey) => (
                              <SelectItem key={itemKey} value={itemKey}>
                                {ENQUIRY_CATEGORY_META[itemKey].label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>

                      {categoryMeta.isEventRelated ? (
                        <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                          <div className="space-y-0.5">
                            <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--accent-secondary)] uppercase">
                              Event &amp; Group Details (Optional)
                            </p>
                            <p className="text-xs text-[var(--text-secondary)]">
                              Share a tentative date or party size to help shape menu or
                              courtyard seating recommendations.
                            </p>
                          </div>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                              id="enq-event-date"
                              label="Preferred Event Date"
                              error={fieldErrors.eventDate}
                              description={`Planning window in ${enquiryConfig.timezoneLabel}.`}
                            >
                              <Input
                                id="enq-event-date"
                                name="eventDate"
                                type="date"
                                min={todayStr}
                                max={maxEventDate}
                                value={eventDate}
                                hasError={Boolean(fieldErrors.eventDate)}
                                aria-describedby={
                                  fieldErrors.eventDate
                                    ? 'enq-event-date-error'
                                    : 'enq-event-date-description'
                                }
                                onChange={(e) => {
                                  setEventDate(e.target.value);
                                  clearFieldError('eventDate');
                                }}
                                className="min-h-[var(--control-touch)] min-w-0 tabular-nums"
                              />
                            </Field>

                            <Field
                              id="enq-event-guests"
                              label="Approximate Guests"
                              error={fieldErrors.approximateGuests}
                              description={`Between ${enquiryConfig.minEventGuests} and ${enquiryConfig.maxEventGuests} guests.`}
                            >
                              <Input
                                id="enq-event-guests"
                                name="approximateGuests"
                                type="number"
                                inputMode="numeric"
                                min={enquiryConfig.minEventGuests}
                                max={enquiryConfig.maxEventGuests}
                                placeholder="e.g., 16"
                                value={approximateGuests}
                                hasError={Boolean(fieldErrors.approximateGuests)}
                                aria-describedby={
                                  fieldErrors.approximateGuests
                                    ? 'enq-event-guests-error'
                                    : 'enq-event-guests-description'
                                }
                                onChange={(e) => {
                                  setApproximateGuests(e.target.value);
                                  clearFieldError('approximateGuests');
                                }}
                                className="min-h-[var(--control-touch)] min-w-0 tabular-nums"
                              />
                            </Field>
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <Divider />

                    {/* 2. Sender Details (At least one contact method required) */}
                    <fieldset className="space-y-5">
                      <legend className="border-b border-[var(--border-hairline)] pb-2 text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--text-muted)] uppercase">
                        Your Contact Details (Use Fictional Details)
                      </legend>

                      <Field
                        id="enq-name"
                        label="Your Name"
                        required
                        error={fieldErrors.senderName}
                      >
                        <Input
                          ref={nameInputRef}
                          id="enq-name"
                          name="senderName"
                          type="text"
                          autoComplete="name"
                          maxLength={80}
                          placeholder="e.g., Rohan Kulkarni (Demo Name)"
                          value={senderName}
                          hasError={Boolean(fieldErrors.senderName)}
                          aria-describedby={
                            fieldErrors.senderName ? 'enq-name-error' : undefined
                          }
                          onChange={(e) => {
                            setSenderName(e.target.value);
                            clearFieldError('senderName');
                          }}
                          className="min-h-[var(--control-touch)]"
                        />
                      </Field>

                      <div className="space-y-3">
                        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                          Provide <strong className="font-medium">at least one</strong>{' '}
                          valid contact method below (phone number or email address).
                        </p>

                        <div className="grid gap-5 sm:grid-cols-2">
                          <Field
                            id="enq-phone"
                            label="Phone Number"
                            error={fieldErrors.senderPhone}
                            description="e.g., +91 80 0000 0000"
                          >
                            <Input
                              id="enq-phone"
                              name="senderPhone"
                              type="tel"
                              autoComplete="tel"
                              maxLength={22}
                              placeholder="+91 80 0000 0000"
                              value={senderPhone}
                              hasError={Boolean(
                                fieldErrors.senderPhone || fieldErrors.contact
                              )}
                              aria-describedby={
                                fieldErrors.senderPhone
                                  ? 'enq-phone-error'
                                  : fieldErrors.contact
                                    ? 'enq-contact-error'
                                    : 'enq-phone-description'
                              }
                              onChange={(e) => {
                                setSenderPhone(e.target.value);
                                clearFieldError('senderPhone');
                                clearFieldError('contact');
                              }}
                              className="min-h-[var(--control-touch)] tabular-nums"
                            />
                          </Field>

                          <Field
                            id="enq-email"
                            label="Email Address"
                            error={fieldErrors.senderEmail}
                            description="e.g., guest@example.com"
                          >
                            <Input
                              id="enq-email"
                              name="senderEmail"
                              type="email"
                              autoComplete="email"
                              maxLength={160}
                              placeholder="guest@example.com"
                              value={senderEmail}
                              hasError={Boolean(
                                fieldErrors.senderEmail || fieldErrors.contact
                              )}
                              aria-describedby={
                                fieldErrors.senderEmail
                                  ? 'enq-email-error'
                                  : fieldErrors.contact
                                    ? 'enq-contact-error'
                                    : 'enq-email-description'
                              }
                              onChange={(e) => {
                                setSenderEmail(e.target.value);
                                clearFieldError('senderEmail');
                                clearFieldError('contact');
                              }}
                              className="min-h-[var(--control-touch)]"
                            />
                          </Field>
                        </div>

                        {fieldErrors.contact ? (
                          <p
                            id="enq-contact-error"
                            role="alert"
                            className="text-xs leading-relaxed font-medium text-[var(--status-destructive-fg)]"
                          >
                            {fieldErrors.contact}
                          </p>
                        ) : null}
                      </div>
                    </fieldset>

                    <Divider />

                    {/* 3. Message */}
                    <div className="space-y-5">
                      <Field
                        id="enq-subject"
                        label="Subject"
                        required
                        error={fieldErrors.subject}
                        description={`Up to ${MAX_ENQUIRY_SUBJECT_LENGTH} characters.`}
                      >
                        <Input
                          id="enq-subject"
                          name="subject"
                          type="text"
                          maxLength={MAX_ENQUIRY_SUBJECT_LENGTH}
                          placeholder={categoryMeta.subjectPlaceholder}
                          value={subject}
                          hasError={Boolean(fieldErrors.subject)}
                          aria-describedby={
                            fieldErrors.subject
                              ? 'enq-subject-error'
                              : 'enq-subject-description'
                          }
                          onChange={(e) => {
                            setSubject(e.target.value);
                            clearFieldError('subject');
                          }}
                          className="min-h-[var(--control-touch)]"
                        />
                      </Field>

                      <Field
                        id="enq-message"
                        label="Message"
                        required
                        error={fieldErrors.message}
                        description={`${message.length} / ${MAX_ENQUIRY_MESSAGE_LENGTH} characters · Include dietary preferences, preferred service window, or questions.`}
                      >
                        <Textarea
                          id="enq-message"
                          name="message"
                          rows={5}
                          maxLength={MAX_ENQUIRY_MESSAGE_LENGTH}
                          placeholder="Share any context about your visit, menu questions, or group celebration..."
                          value={message}
                          hasError={Boolean(fieldErrors.message)}
                          aria-describedby={
                            fieldErrors.message
                              ? 'enq-message-error'
                              : 'enq-message-description'
                          }
                          onChange={(e) => {
                            setMessage(e.target.value);
                            clearFieldError('message');
                          }}
                        />
                      </Field>
                    </div>

                    <div className="space-y-4 border-t border-[var(--border-hairline)] pt-5">
                      <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                        Privacy note: Submissions stay ephemeral in memory for this
                        preview only and are never stored in browser storage or delivered
                        externally.
                      </p>
                      <RestaurantCta
                        type="submit"
                        tone="primary"
                        size="lg"
                        isLoading={isSubmitting}
                        loadingText="Validating Enquiry..."
                        className="w-full sm:w-auto"
                      >
                        <Send aria-hidden="true" />
                        <span>Send Demonstration Enquiry</span>
                      </RestaurantCta>
                    </div>
                  </form>
                )}
              </Surface>
            </div>

            {/* Location, Hours & Private Dining Sidebar */}
            <aside className="space-y-8 lg:col-span-5">
              <MediaFrame aspect="3/2" caption={supportingImage.caption}>
                <Image
                  src={supportingImage.src}
                  alt={supportingImage.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center"
                />
              </MediaFrame>

              {/* Fictional Showcase Location & Hours */}
              <Surface variant="default" padding="md" className="space-y-5">
                <div className="space-y-1">
                  <p className="flex items-center gap-2 text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--accent-primary)] uppercase">
                    <MapPin aria-hidden="true" className="size-3.5" />
                    <span>Location &amp; Hours (Demonstration Only)</span>
                  </p>
                  <h2 className="font-[family-name:var(--font-display)] text-2xl text-[var(--text-primary)]">
                    {businessName} · {neighborhood}
                  </h2>
                </div>

                <address className="space-y-1.5 text-sm leading-relaxed text-[var(--text-secondary)] not-italic">
                  <p>{contact.addressLine1}</p>
                  <p>{contact.addressLine2}</p>
                  <p className="pt-2 font-medium text-[var(--text-primary)] tabular-nums">
                    {contact.phoneDisplay}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{contact.email}</p>
                </address>

                <p className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs leading-relaxed text-[var(--text-muted)]">
                  {contact.demoDisclaimer}
                </p>

                <Divider />

                <dl className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                  {hours.map((row) => (
                    <div
                      key={row.days}
                      className="flex flex-col justify-between gap-0.5 py-2.5 text-sm sm:flex-row sm:items-baseline"
                    >
                      <dt className="font-medium text-[var(--text-primary)]">
                        {row.days}
                      </dt>
                      <dd className="text-[var(--text-secondary)] tabular-nums">
                        {row.hours}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Surface>

              {/* Private Dining & Navigation Cross-Links */}
              <Surface variant="default" padding="md" className="space-y-4">
                <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--accent-secondary)] uppercase">
                  Private Dining &amp; Celebrations
                </p>
                <ul className="space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {enquiryConfig.privateDiningHighlights.map((point) => (
                    <li
                      key={point}
                      className="border-l-2 border-[var(--border-strong)] pl-3"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <RestaurantCta asChild tone="secondary" size="md">
                    <Link href={`/s/${businessSlug}/reservations`}>
                      <CalendarClock aria-hidden="true" />
                      <span>Table Reservations (1–8)</span>
                    </Link>
                  </RestaurantCta>
                  <RestaurantCta asChild tone="secondary" size="md">
                    <Link href={`/s/${businessSlug}/menu`}>
                      <span>View Menu</span>
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </RestaurantCta>
                </div>
              </Surface>
            </aside>
          </EditorialGrid>
        </EditorialContainer>
      </EditorialSection>
    </main>
  );
}
