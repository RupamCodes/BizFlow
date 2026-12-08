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
import { Button } from '@/components/ui/button';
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
import { cn } from '@/lib/cn';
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
  const confirmationCardRef = React.useRef<HTMLDivElement | null>(null);
  const confirmationHeadingRef = React.useRef<HTMLHeadingElement | null>(null);
  const nameInputRef = React.useRef<HTMLInputElement | null>(null);

  const categoryMeta = ENQUIRY_CATEGORY_META[category];

  React.useEffect(() => {
    if (submissionResult) {
      window.requestAnimationFrame(() => {
        confirmationCardRef.current?.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'start',
        });
        confirmationHeadingRef.current?.focus({ preventScroll: true });
      });
    }
  }, [submissionResult, reduced]);

  const clearFieldError = (key: keyof EnquiryFieldErrors) => {
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const handleFillDemo = () => {
    const demoCategory = 'private-dining' as EnquiryCategory;
    const demoEventDate = addDaysToIsoDate(todayStr, 14);

    setCategory(demoCategory);
    setSenderName('Arjun Nair (Demo)');
    setSenderPhone('+91 80 0000 0000');
    setSenderEmail('demo@saffron-and-salt.example');
    setSubject('Semi-private courtyard dinner for 14');
    setMessage(
      'We are planning a birthday celebration for approximately 14 guests in mid-next month. We would like to understand the courtyard semi-private dining options, set menu possibilities, and any minimum spend requirements. We prefer an evening seating around 7:30 PM. Please let us know availability and next steps.'
    );
    setEventDate(demoEventDate);
    setApproximateGuests('14');
    setFieldErrors({});
    setShowCategoryLinkNotice(false);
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
          errorSummaryRef.current?.scrollIntoView({
            behavior: reduced ? 'auto' : 'smooth',
            block: 'start',
          });
          errorSummaryRef.current?.focus({ preventScroll: true });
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
    <main className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Compact Header — brings contact details and enquiry form straight into viewport */}
      <header className="px-4 pt-10 pb-8 sm:px-8 sm:pt-14 sm:pb-10">
        <div className="mx-auto flex max-w-[var(--container-editorial)] flex-col justify-between gap-4 border-b border-[#C8C1B4] pb-8 md:flex-row md:items-end">
          <div className="space-y-3">
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.6rem,6vw,4.75rem)] leading-[0.98] font-normal tracking-[-0.02em] text-[#141210]">
              Contact &amp; Private Dining
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#433E38]">
              Write to the demonstration host desk for courtyard gatherings, full-room
              buyouts, menu allergies, or general notes.
            </p>
          </div>
          <Link
            href={`/s/${businessSlug}/reservations`}
            className="inline-flex w-fit items-center gap-2 border-b border-[#641F2B] pb-1 text-sm font-medium text-[#641F2B] transition-colors hover:border-[#141210] hover:text-[#141210]"
          >
            <span>Table requests (1–8 guests)</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </header>

      {/* Immediate Two-Column Workspace */}
      <section id="guest-workflow" className="px-4 pb-16 sm:px-8 sm:pb-24">
        <div className="mx-auto grid max-w-[var(--container-editorial)] grid-cols-1 gap-10 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
          {/* Left Column: Structured Venue Info + Restrained Architectural Study */}
          <aside className="order-2 space-y-6 lg:sticky lg:top-24 lg:order-1">
            <div className="space-y-5 rounded-[var(--radius-md)] border border-[#D8D2C7] bg-[#EFECE5] p-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-sm)] bg-[#D8D2C7]">
                <Image
                  src={supportingImage.src}
                  alt={supportingImage.alt}
                  fill
                  priority
                  loading="eager"
                  sizes="(max-width: 1024px) 100vw, 340px"
                  className="photo-editorial-grade object-cover object-center"
                />
              </div>

              <div className="space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#641F2B]">
                  <MapPin aria-hidden="true" className="size-3.5" />
                  <span>Demonstration Location</span>
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-normal text-[#141210]">
                  {businessName} · {neighborhood}
                </h2>
              </div>

              <address className="space-y-1 text-sm leading-relaxed text-[#433E38] not-italic">
                <p>{contact.addressLine1}</p>
                <p>{contact.addressLine2}</p>
                <p className="pt-2 font-medium text-[#141210] tabular-nums">
                  {contact.phoneDisplay}
                </p>
                <p className="text-[#6B645C]">{contact.email}</p>
              </address>

              <Divider />

              <div className="space-y-2.5 text-sm">
                <p className="flex items-center gap-2 font-medium text-[#141210]">
                  <CalendarClock aria-hidden="true" className="size-4 text-[#641F2B]" />
                  <span>Hours ({enquiryConfig.timezoneLabel})</span>
                </p>
                <dl className="divide-y divide-[#D8D2C7]">
                  {hours.map((row) => (
                    <div
                      key={row.days}
                      className="flex items-baseline justify-between py-2"
                    >
                      <dt className="text-[#433E38]">{row.days}</dt>
                      <dd className="font-medium text-[#141210] tabular-nums">
                        {row.hours}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="space-y-2.5 rounded-[var(--radius-md)] border border-[#D8D2C7] bg-[#FCFBF8] p-5">
              <h3 className="text-sm font-medium text-[#141210]">Private Dining Notes</h3>
              <ul className="space-y-2 text-xs leading-relaxed text-[#433E38]">
                {enquiryConfig.privateDiningHighlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Right Column: Immediate Enquiry Form */}
          <div className="order-1 min-w-0 space-y-6 lg:order-2">
            <DemoSubmissionDisclosure kind="enquiry" />

            {showCategoryLinkNotice ? (
              <Alert variant="info" title="Notice">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    An unrecognised topic parameter in the link was safely reset to
                    General Question.
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCategoryLinkNotice(false)}
                    className="cursor-pointer font-medium text-[#141210] underline underline-offset-4"
                  >
                    Dismiss
                  </button>
                </div>
              </Alert>
            ) : null}

            {submissionResult ? (
              <motion.div
                ref={confirmationCardRef}
                data-confirmation-card
                initial={reduced ? false : { opacity: 0.5, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                role="status"
                aria-live="polite"
                className="scroll-mt-28 space-y-6 rounded-[var(--radius-md)] border border-[#C8C1B4] bg-[#FCFBF8] p-6 shadow-[var(--shadow-sm)] sm:p-10"
              >
                <div className="space-y-3 border-b border-[#E5E0D7] pb-5">
                  <span className="inline-flex items-center rounded-full bg-[#641F2B] px-3.5 py-1 text-xs font-medium text-[#F8F6F0]">
                    Demonstration Only — Not Delivered
                  </span>
                  <h2
                    ref={confirmationHeadingRef}
                    tabIndex={-1}
                    className="flex items-start gap-2.5 scroll-mt-32 font-[family-name:var(--font-display)] text-3xl text-[#141210] focus:outline-none sm:text-4xl"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-1 size-6 shrink-0 text-[#641F2B]"
                    />
                    <span>{submissionResult.message}</span>
                  </h2>
                  <p className="text-sm leading-relaxed text-[#433E38]">
                    Your enquiry passed validation cleanly. Below is a preview of what
                    would be queued for the host desk once connected.
                  </p>
                </div>

                <dl className="divide-y divide-[#E5E0D7]">
                  <DemoSummaryRow
                    label="Reference Code"
                    value={submissionResult.summary.referenceCode}
                    mono
                  />
                  <DemoSummaryRow
                    label="Topic"
                    value={submissionResult.summary.categoryLabel}
                  />
                  <DemoSummaryRow
                    label="From"
                    value={submissionResult.summary.senderName}
                  />
                  <DemoSummaryRow
                    label="Contact"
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

                <div className="rounded-[var(--radius-sm)] border border-[#DFC08F] bg-[#F8F0E2] px-4 py-3 text-sm leading-relaxed text-[#8A560B]">
                  {submissionResult.disclaimer}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <RestaurantCta
                    type="button"
                    onClick={handleStartAnother}
                    className="rounded-[var(--radius-sm)] border-[#641F2B] bg-[#641F2B] text-[#F8F6F0] hover:bg-[#4E1721]"
                  >
                    Send Another Demonstration Enquiry
                  </RestaurantCta>
                  <RestaurantCta
                    asChild
                    tone="secondary"
                    className="border-[#C8C1B4] text-[#141210]"
                  >
                    <Link href={`/s/${businessSlug}/reservations`}>
                      <span>Request a Table</span>
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </RestaurantCta>
                </div>
              </motion.div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span className="text-xs font-medium text-[#D99532] tracking-[0.05em] uppercase">
                    Quick Test
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleFillDemo}
                    className="rounded-[var(--radius-sm)] border-[#D8D2C7] bg-transparent text-[#141210] hover:bg-[#EFECE5]"
                  >
                    Fill Demo Details
                  </Button>
                </div>
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <FormErrorSummary ref={errorSummaryRef} items={errorSummaryItems} />

                  {/* Enquiry Category */}
                  <div className="space-y-5 rounded-[var(--radius-md)] border border-[#D8D2C7] bg-[#FCFBF8] p-6 sm:p-8">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl font-normal text-[#141210] sm:text-3xl">
                      1. Select Topic
                    </h2>

                    <div className="sm:hidden">
                      <Select
                        value={category}
                        onValueChange={(val) => {
                          setCategory(val as EnquiryCategory);
                          clearFieldError('category');
                          clearFieldError('eventDate');
                          clearFieldError('approximateGuests');
                        }}
                      >
                        <SelectTrigger
                          id="enq-category"
                          aria-label="Enquiry Category"
                          className="h-11 border-[#C8C1B4] bg-[#F8F6F0]"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ENQUIRY_CATEGORY_ORDER.map((key) => (
                            <SelectItem key={key} value={key}>
                              {ENQUIRY_CATEGORY_META[key].label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div
                      role="radiogroup"
                      aria-label="Enquiry topic"
                      className="hidden flex-wrap gap-2 sm:flex"
                    >
                      {ENQUIRY_CATEGORY_ORDER.map((key) => {
                        const active = category === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => {
                              setCategory(key);
                              clearFieldError('category');
                              clearFieldError('eventDate');
                              clearFieldError('approximateGuests');
                            }}
                            className={cn(
                              'cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                              active
                                ? 'border-[#641F2B] bg-[#641F2B] text-[#F8F6F0]'
                                : 'border-[#D8D2C7] bg-[#F8F6F0] text-[#433E38] hover:border-[#641F2B]'
                            )}
                          >
                            {ENQUIRY_CATEGORY_META[key].label}
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-sm text-[#433E38]">{categoryMeta.description}</p>

                    <AnimatePresence initial={false}>
                      {categoryMeta.isEventRelated ? (
                        <motion.div
                          key="event-conditional-fields"
                          initial={reduced ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={reduced ? undefined : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="grid gap-5 border-t border-[#E5E0D7] pt-5 sm:grid-cols-2">
                            <Field
                              label="Preferred Event Date (Optional)"
                              id="enq-event-date"
                              description="Up to 365 days ahead."
                              error={fieldErrors.eventDate}
                            >
                              <Input
                                id="enq-event-date"
                                type="date"
                                min={todayStr}
                                max={maxEventDate}
                                value={eventDate}
                                aria-invalid={Boolean(fieldErrors.eventDate)}
                                onChange={(e) => {
                                  setEventDate(e.target.value);
                                  clearFieldError('eventDate');
                                }}
                                className="h-11 border-[#C8C1B4] bg-[#F8F6F0] tabular-nums"
                              />
                            </Field>

                            <Field
                              label="Approximate Guests (Optional)"
                              id="enq-event-guests"
                              description={`Between ${enquiryConfig.minEventGuests} and ${enquiryConfig.maxEventGuests} guests.`}
                              error={fieldErrors.approximateGuests}
                            >
                              <Input
                                id="enq-event-guests"
                                type="number"
                                inputMode="numeric"
                                min={enquiryConfig.minEventGuests}
                                max={enquiryConfig.maxEventGuests}
                                placeholder="e.g., 16"
                                value={approximateGuests}
                                aria-invalid={Boolean(fieldErrors.approximateGuests)}
                                onChange={(e) => {
                                  setApproximateGuests(e.target.value);
                                  clearFieldError('approximateGuests');
                                }}
                                className="h-11 border-[#C8C1B4] bg-[#F8F6F0] tabular-nums"
                              />
                            </Field>
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>

                  {/* Contact & Message Details */}
                  <div className="space-y-5 rounded-[var(--radius-md)] border border-[#D8D2C7] bg-[#FCFBF8] p-6 sm:p-8">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl font-normal text-[#141210] sm:text-3xl">
                      2. Contact &amp; Message
                    </h2>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field
                        label="Your Name"
                        id="enq-name"
                        required
                        error={fieldErrors.senderName}
                        className="sm:col-span-2"
                      >
                        <Input
                          ref={nameInputRef}
                          id="enq-name"
                          type="text"
                          autoComplete="name"
                          placeholder="e.g., Arjun Nair (Demo Name)"
                          value={senderName}
                          aria-invalid={Boolean(fieldErrors.senderName)}
                          onChange={(e) => {
                            setSenderName(e.target.value);
                            clearFieldError('senderName');
                          }}
                          className="h-11 border-[#C8C1B4] bg-[#F8F6F0]"
                        />
                      </Field>

                      <Field
                        label="Phone Number"
                        id="enq-phone"
                        description="Provide phone or email."
                        error={fieldErrors.senderPhone ?? fieldErrors.contact}
                      >
                        <Input
                          id="enq-phone"
                          type="tel"
                          autoComplete="tel"
                          placeholder="+91 80 0000 0000"
                          value={senderPhone}
                          aria-invalid={Boolean(
                            fieldErrors.senderPhone || fieldErrors.contact
                          )}
                          onChange={(e) => {
                            setSenderPhone(e.target.value);
                            clearFieldError('senderPhone');
                            clearFieldError('contact');
                          }}
                          className="h-11 border-[#C8C1B4] bg-[#F8F6F0] tabular-nums"
                        />
                      </Field>

                      <Field
                        label="Email Address"
                        id="enq-email"
                        description="Provide email or phone."
                        error={fieldErrors.senderEmail}
                      >
                        <Input
                          id="enq-email"
                          type="email"
                          autoComplete="email"
                          placeholder="guest@example.com"
                          value={senderEmail}
                          aria-invalid={Boolean(
                            fieldErrors.senderEmail || fieldErrors.contact
                          )}
                          onChange={(e) => {
                            setSenderEmail(e.target.value);
                            clearFieldError('senderEmail');
                            clearFieldError('contact');
                          }}
                          className="h-11 border-[#C8C1B4] bg-[#F8F6F0]"
                        />
                      </Field>

                      <Field
                        label="Subject"
                        id="enq-subject"
                        required
                        description={`${subject.length}/${MAX_ENQUIRY_SUBJECT_LENGTH} characters`}
                        error={fieldErrors.subject}
                        className="sm:col-span-2"
                      >
                        <Input
                          id="enq-subject"
                          type="text"
                          maxLength={MAX_ENQUIRY_SUBJECT_LENGTH}
                          placeholder="e.g., Semi-private courtyard dinner for 14"
                          value={subject}
                          aria-invalid={Boolean(fieldErrors.subject)}
                          onChange={(e) => {
                            setSubject(e.target.value);
                            clearFieldError('subject');
                          }}
                          className="h-11 border-[#C8C1B4] bg-[#F8F6F0]"
                        />
                      </Field>

                      <Field
                        label="Message"
                        id="enq-message"
                        required
                        description={`${message.length}/${MAX_ENQUIRY_MESSAGE_LENGTH} characters`}
                        error={fieldErrors.message}
                        className="sm:col-span-2"
                      >
                        <Textarea
                          id="enq-message"
                          rows={4}
                          maxLength={MAX_ENQUIRY_MESSAGE_LENGTH}
                          placeholder="Share preferred timing, menu questions, or seating requests..."
                          value={message}
                          aria-invalid={Boolean(fieldErrors.message)}
                          onChange={(e) => {
                            setMessage(e.target.value);
                            clearFieldError('message');
                          }}
                          className="border-[#C8C1B4] bg-[#F8F6F0]"
                        />
                      </Field>
                    </div>
                  </div>

                  {/* Clean Anchored Submit Row */}
                  <div className="flex flex-col gap-4 rounded-[var(--radius-md)] border border-[#D8D2C7] bg-[#EFECE5] p-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-[#433E38]">
                      Ephemeral browser validation — nothing is stored or emailed.
                    </p>
                    <RestaurantCta
                      type="submit"
                      isLoading={isSubmitting}
                      size="lg"
                      className="rounded-[var(--radius-sm)] border-[#641F2B] bg-[#641F2B] text-[#F8F6F0] hover:bg-[#4E1721]"
                    >
                      <Send aria-hidden="true" className="size-4" />
                      <span>Send Demonstration Enquiry</span>
                    </RestaurantCta>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
