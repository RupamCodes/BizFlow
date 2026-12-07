'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CalendarClock, CheckCircle2, MapPin, Send } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  DemoSubmissionDisclosure,
  DemoSummaryRow,
  FormErrorSummary,
  type FormValidationErrorItem,
} from '@/components/site/demo-form-feedback';
import { RestaurantCta } from '@/components/site/restaurant-cta';
import { Alert } from '@/components/ui/alert';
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
  const reduced = useReducedMotion();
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
    <main className="luxury-paper-grain bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Oxblood Burgundy Host Desk & Correspondence Opening */}
      <header className="grid overflow-hidden border-b border-[#C3A272]/25 bg-gradient-to-br from-[#190F12] via-[#341018] to-[#481923] text-[#F3E9D8] lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-8 px-4 py-12 sm:px-10 sm:py-16 lg:col-span-6">
          <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.18em] text-[#C3A272] uppercase">
            {businessName} · {neighborhood} · Host Desk
          </p>
          <div className="space-y-4">
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.35rem,6.5vw,5.5rem)] leading-[0.94] font-normal sm:leading-[0.9]">
              Good conversations <em className="italic text-[#C3A272]">start here.</em>
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-[#D5C4B1] sm:text-base">
              A private courtyard gathering, a dietary question, or a note for our coffee
              counter—write to the demonstration host desk below.
            </p>
          </div>
          <a
            href="#guest-workflow"
            className="inline-flex w-fit items-center gap-2 border-b border-[#C3A272] pb-1.5 font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.12em] text-[#F3E9D8] uppercase transition-colors hover:text-[#C3A272]"
          >
            <span>Begin your enquiry</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>

        <figure className="relative min-h-[300px] border-t border-[#C3A272]/25 bg-[#190F12] lg:col-span-6 lg:min-h-[460px] lg:border-t-0 lg:border-l">
          <Image
            src={supportingImage.src}
            alt={supportingImage.alt}
            fill
            priority
            loading="eager"
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="photo-editorial-grade object-cover object-center"
          />
          <figcaption className="sr-only">{supportingImage.caption}</figcaption>
        </figure>
      </header>

      {/* Reversed Asymmetric Correspondence Workspace: Location Sidebar Left, Stationery Form Right */}
      <section id="guest-workflow" className="px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto grid max-w-[var(--container-editorial)] grid-cols-1 gap-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
          {/* Location, Hours & Private Dining Guide */}
          <aside className="order-2 space-y-6 lg:sticky lg:top-20 lg:order-1">
            <div className="space-y-5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <div className="space-y-1">
                <p className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.14em] text-[var(--accent-primary)] uppercase">
                  <MapPin aria-hidden="true" className="size-3.5" />
                  <span>Location &amp; Hours (Demo)</span>
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-normal text-[var(--text-primary)]">
                  {businessName} · {neighborhood}
                </h2>
              </div>

              <address className="space-y-1.5 text-sm leading-relaxed text-[var(--text-secondary)] not-italic">
                <p>{contact.addressLine1}</p>
                <p>{contact.addressLine2}</p>
                <p className="pt-2 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--text-primary)] tabular-nums">
                  {contact.phoneDisplay}
                </p>
                <p className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
                  {contact.email}
                </p>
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
                    <dt className="font-medium text-[var(--text-primary)]">{row.days}</dt>
                    <dd className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-secondary)] tabular-nums">
                      {row.hours}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="space-y-4 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
                Private Dining &amp; Gatherings
              </p>
              <ul className="space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {enquiryConfig.privateDiningHighlights.map((point) => (
                  <li
                    key={point}
                    className="border-l-2 border-[var(--accent-primary)] pl-3"
                  >
                    {point}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <RestaurantCta asChild tone="secondary" size="md">
                  <Link href={`/s/${businessSlug}/reservations`}>
                    <CalendarClock aria-hidden="true" />
                    <span>Table Booking (1–8)</span>
                  </Link>
                </RestaurantCta>
                <RestaurantCta asChild tone="secondary" size="md">
                  <Link href={`/s/${businessSlug}/menu`}>
                    <span>View Menu</span>
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </RestaurantCta>
              </div>
            </div>
          </aside>

          {/* Guest Enquiry Stationery Form */}
          <div className="order-1 min-w-0 space-y-6 lg:order-2">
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
              <motion.div
                initial={reduced ? false : { opacity: 0.5, scale: 0.985, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                role="status"
                aria-live="polite"
                className="space-y-6 rounded-[var(--radius-sm)] border-2 border-[#C3A272]/70 bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-sm)] sm:p-10"
              >
                <div className="space-y-3 border-b border-[var(--border-strong)] pb-5">
                  <span className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[#481923] bg-[#481923] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.12em] text-[#F3E9D8] uppercase">
                    Demonstration Only — Not Delivered
                  </span>
                  <h2
                    ref={confirmationHeadingRef}
                    tabIndex={-1}
                    className="flex items-start gap-2.5 font-[family-name:var(--font-display)] text-3xl text-[#190F12] focus:outline-none sm:text-4xl"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-1 size-6 shrink-0 text-[#A34537]"
                    />
                    <span>{submissionResult.message}</span>
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    Your enquiry fields passed validation cleanly. Here is a summary of
                    what would be queued for the host desk once a backend is connected.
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
              </motion.div>
            ) : (
              <form noValidate onSubmit={handleSubmit} className="space-y-6">
                <FormErrorSummary ref={errorSummaryRef} items={errorSummaryItems} />

                {/* 1. Category & Optional Event Details */}
                <fieldset className="space-y-5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 sm:p-8">
                  <legend className="px-2 font-[family-name:var(--font-display)] text-2xl font-normal text-[var(--text-primary)]">
                    I · Enquiry Topic
                  </legend>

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
                        className="min-h-[44px]"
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

                  <AnimatePresence initial={false}>
                    {categoryMeta.isEventRelated ? (
                      <motion.div
                        key="event-details-panel"
                        initial={reduced ? false : { opacity: 0.4, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? undefined : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="space-y-4 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                      >
                        <div className="space-y-0.5">
                          <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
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
                              className="min-h-[44px] min-w-0 tabular-nums"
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
                              className="min-h-[44px] min-w-0 tabular-nums"
                            />
                          </Field>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </fieldset>

                {/* 2. Sender Contact Details */}
                <fieldset className="space-y-5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 sm:p-8">
                  <legend className="px-2 font-[family-name:var(--font-display)] text-2xl font-normal text-[var(--text-primary)]">
                    II · Contact Details (Use Fictional Details)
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
                      className="min-h-[44px]"
                    />
                  </Field>

                  <div className="space-y-3">
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      Provide <strong className="font-medium">at least one</strong> valid
                      contact method below (phone number or email address).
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
                          className="min-h-[44px] tabular-nums"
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
                          className="min-h-[44px]"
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

                {/* 3. Message */}
                <fieldset className="space-y-5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 sm:p-8">
                  <legend className="px-2 font-[family-name:var(--font-display)] text-2xl font-normal text-[var(--text-primary)]">
                    III · Your Note
                  </legend>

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
                      className="min-h-[44px]"
                    />
                  </Field>

                  <Field
                    id="enq-message"
                    label="Message"
                    required
                    error={fieldErrors.message}
                    description={`${message.length} / ${MAX_ENQUIRY_MESSAGE_LENGTH} characters · Dietary preferences, service window, or questions.`}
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
                </fieldset>

                <div className="flex flex-col justify-between gap-4 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    Ephemeral memory validation only — never stored or emailed.
                  </p>
                  <RestaurantCta
                    type="submit"
                    tone="primary"
                    size="lg"
                    isLoading={isSubmitting}
                    loadingText="Validating Enquiry..."
                    className="w-full shrink-0 sm:w-auto"
                  >
                    <Send aria-hidden="true" />
                    <span>Send Demonstration Enquiry</span>
                  </RestaurantCta>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
