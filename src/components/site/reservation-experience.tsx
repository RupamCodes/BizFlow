'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/cn';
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
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { MAX_SPECIAL_REQUESTS_LENGTH } from '@/modules/reservations/schema';
import { submitDemoReservationRequest } from '@/modules/reservations/submit';
import {
  findFirstOpenReservationDate,
  formatRestaurantDateDisplay,
  getDateBookingAvailability,
  getTimeSlotsForDate,
} from '@/modules/reservations/timezone';
import {
  RESERVATION_OCCASION_LABELS,
  RESERVATION_OCCASION_ORDER,
  type ReservationFieldErrors,
  type ReservationOccasion,
  type ReservationSubmissionResult,
  type RestaurantReservationConfig,
  type TimeSlotOption,
} from '@/modules/reservations/types';
import type { MediaItem, OpeningHourRow } from '@/modules/website/types';

export interface ReservationExperienceProps {
  businessSlug: string;
  businessName: string;
  neighborhood: string;
  config: RestaurantReservationConfig;
  hours: readonly OpeningHourRow[];
  supportingImage: MediaItem;
  initialNowIso: string;
  initialDate?: string;
  initialGuestCount?: number;
  initialParamNotice?: string;
}

const FIELD_ID_MAP: Readonly<
  Record<keyof ReservationFieldErrors, { id: string; label: string }>
> = {
  businessSlug: { id: 'res-date', label: 'Restaurant' },
  requestedDate: { id: 'res-date', label: 'Dining Date' },
  timeSlot: { id: 'res-time-group', label: 'Preferred Time' },
  guestCount: { id: 'res-guests', label: 'Number of Guests' },
  guestName: { id: 'res-name', label: 'Guest Name' },
  guestPhone: { id: 'res-phone', label: 'Phone Number' },
  guestEmail: { id: 'res-email', label: 'Email Address' },
  occasion: { id: 'res-occasion', label: 'Occasion' },
  specialRequests: { id: 'res-requests', label: 'Special Requests' },
};

export function ReservationExperience({
  businessSlug,
  businessName,
  neighborhood,
  config,
  hours,
  supportingImage,
  initialNowIso,
  initialDate,
  initialGuestCount = 2,
  initialParamNotice,
}: ReservationExperienceProps) {
  const reduced = useReducedMotion();
  const referenceNow = React.useMemo(() => new Date(initialNowIso), [initialNowIso]);
  const firstOpenDate = React.useMemo(
    () => findFirstOpenReservationDate(config, referenceNow),
    [config, referenceNow]
  );

  const [requestedDate, setRequestedDate] = React.useState<string>(
    initialDate ?? firstOpenDate
  );
  const [guestCountInput, setGuestCountInput] = React.useState<string>(
    String(initialGuestCount)
  );
  const [timeSlot, setTimeSlot] = React.useState<string>('');
  const [guestName, setGuestName] = React.useState<string>('');
  const [guestPhone, setGuestPhone] = React.useState<string>('');
  const [guestEmail, setGuestEmail] = React.useState<string>('');
  const [occasion, setOccasion] = React.useState<string>('none');
  const [specialRequests, setSpecialRequests] = React.useState<string>('');
  const [paramNotice, setParamNotice] = React.useState<string | undefined>(
    initialParamNotice
  );

  const [fieldErrors, setFieldErrors] = React.useState<ReservationFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [submissionResult, setSubmissionResult] = React.useState<Extract<
    ReservationSubmissionResult,
    { status: 'demonstration_validated' }
  > | null>(null);

  const errorSummaryRef = React.useRef<HTMLDivElement | null>(null);
  const confirmationHeadingRef = React.useRef<HTMLHeadingElement | null>(null);
  const dateInputRef = React.useRef<HTMLInputElement | null>(null);

  const dateAvailability = React.useMemo(
    () => getDateBookingAvailability(requestedDate, config, referenceNow),
    [requestedDate, config, referenceNow]
  );

  const slotsForDate = React.useMemo(
    () => getTimeSlotsForDate(requestedDate, config, referenceNow),
    [requestedDate, config, referenceNow]
  );

  const groupedSlots = React.useMemo(() => {
    const groups: Array<{
      id: string;
      label: string;
      slots: TimeSlotOption[];
    }> = [];
    for (const slot of slotsForDate) {
      let existing = groups.find((g) => g.id === slot.periodId);
      if (!existing) {
        existing = { id: slot.periodId, label: slot.periodLabel, slots: [] };
        groups.push(existing);
      }
      existing.slots.push(slot);
    }
    return groups;
  }, [slotsForDate]);

  const effectiveTimeSlot = React.useMemo(
    () =>
      slotsForDate.some((slot) => slot.value === timeSlot && slot.isAvailable)
        ? timeSlot
        : '',
    [slotsForDate, timeSlot]
  );

  React.useEffect(() => {
    if (submissionResult) {
      confirmationHeadingRef.current?.focus();
    }
  }, [submissionResult]);

  const handleDateChange = (nextDate: string) => {
    setRequestedDate(nextDate);
    const nextSlots = getTimeSlotsForDate(nextDate, config, referenceNow);
    if (!nextSlots.some((slot) => slot.value === timeSlot && slot.isAvailable)) {
      setTimeSlot('');
    }
    clearFieldError('requestedDate');
    clearFieldError('timeSlot');
  };

  const numericGuests = Number(guestCountInput);
  const isGuestInteger =
    guestCountInput.trim().length > 0 && Number.isInteger(numericGuests);

  const adjustGuests = (delta: number) => {
    const baseline = isGuestInteger ? numericGuests : config.minGuests;
    const next = Math.min(config.maxGuests, Math.max(config.minGuests, baseline + delta));
    setGuestCountInput(String(next));
    setFieldErrors((prev) => ({ ...prev, guestCount: undefined }));
  };

  const clearFieldError = (key: keyof ReservationFieldErrors) => {
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const liveNow = new Date();
      const result = await submitDemoReservationRequest(
        {
          businessSlug,
          requestedDate,
          timeSlot: effectiveTimeSlot,
          guestCount: guestCountInput,
          guestName,
          guestPhone,
          guestEmail,
          occasion: occasion === 'none' ? '' : (occasion as ReservationOccasion),
          specialRequests,
        },
        businessName,
        config,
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
    setRequestedDate(firstOpenDate);
    setTimeSlot('');
    setGuestCountInput('2');
    setGuestName('');
    setGuestPhone('');
    setGuestEmail('');
    setOccasion('none');
    setSpecialRequests('');
    window.requestAnimationFrame(() => {
      dateInputRef.current?.focus();
    });
  };

  const errorSummaryItems: FormValidationErrorItem[] = Object.entries(fieldErrors)
    .filter((entry): entry is [keyof ReservationFieldErrors, string] => Boolean(entry[1]))
    .map(([key, message]) => ({
      fieldId: FIELD_ID_MAP[key].id,
      label: FIELD_ID_MAP[key].label,
      message,
    }));

  const hasPastSameDaySlots = slotsForDate.some((slot) => !slot.isAvailable);

  return (
    <main className="luxury-paper-grain bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Oxblood Burgundy Private Dining Invitation Opening */}
      <header className="grid border-b border-[#C3A272]/25 bg-gradient-to-br from-[#481923] via-[#2D0F17] to-[#190F12] text-[#F3E9D8] lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-8 px-4 py-12 sm:px-10 sm:py-16 lg:col-span-6">
          <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.18em] text-[#C3A272] uppercase">
            {businessName} · {neighborhood} · Private Table Request
          </p>
          <div className="space-y-4">
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(3rem,6.5vw,5.5rem)] leading-[0.9] font-normal">
              A table,
              <br />
              <em className="italic text-[#C3A272]">a little time.</em>
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-[#D5C4B1] sm:text-base">
              Choose your date and seating, then tell us who’s joining. This workflow
              validates service rules in {config.timezoneLabel} without holding a live
              table.
            </p>
          </div>
          <a
            href="#guest-workflow"
            className="inline-flex w-fit items-center gap-2 border-b border-[#C3A272] pb-1.5 font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.12em] text-[#F3E9D8] uppercase transition-colors hover:text-[#C3A272]"
          >
            <span>Begin your invitation</span>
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
            className="photo-editorial-grade object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#190F12]/45 via-transparent to-transparent"
          />
          <figcaption className="sr-only">{supportingImage.caption}</figcaption>
        </figure>
      </header>

      {/* Main Two-Column Stationery Workflow */}
      <section id="guest-workflow" className="px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto grid max-w-[var(--container-editorial)] grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          {/* Primary Stationery Form Column */}
          <div className="min-w-0 space-y-6">
            <DemoSubmissionDisclosure kind="reservation" />

            {paramNotice ? (
              <Alert variant="info" title="Link Schedule Notice">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>{paramNotice}</span>
                  <button
                    type="button"
                    onClick={() => setParamNotice(undefined)}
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
                    Demonstration Only — Not Confirmed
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
                    All booking rules, date limits, and seating times were validated in{' '}
                    {config.timezoneLabel}. Below is a summary of your preview request.
                  </p>
                </div>

                <dl className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                  <DemoSummaryRow
                    label="Demo Reference"
                    value={submissionResult.summary.referenceCode}
                    mono
                  />
                  <DemoSummaryRow
                    label="Dining Date"
                    value={submissionResult.summary.formattedDate}
                  />
                  <DemoSummaryRow
                    label="Requested Seating"
                    value={`${submissionResult.summary.formattedTime} (${submissionResult.summary.timezoneLabel})`}
                  />
                  <DemoSummaryRow
                    label="Party Size"
                    value={`${submissionResult.summary.guestCount} ${
                      submissionResult.summary.guestCount === 1 ? 'Guest' : 'Guests'
                    }`}
                  />
                  <DemoSummaryRow
                    label="Guest Name"
                    value={submissionResult.summary.guestName}
                  />
                  {submissionResult.summary.occasionLabel ? (
                    <DemoSummaryRow
                      label="Occasion"
                      value={submissionResult.summary.occasionLabel}
                    />
                  ) : null}
                  {submissionResult.summary.specialRequests ? (
                    <DemoSummaryRow
                      label="Special Requests"
                      value={submissionResult.summary.specialRequests}
                    />
                  ) : null}
                </dl>

                <Alert variant="warning" title="No Real Reservation Was Created">
                  {submissionResult.disclaimer}
                </Alert>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <RestaurantCta
                    type="button"
                    tone="primary"
                    onClick={handleStartAnother}
                  >
                    Start Another Demonstration Request
                  </RestaurantCta>
                  <RestaurantCta asChild tone="secondary">
                    <Link href={`/s/${businessSlug}/menu`}>
                      <span>Browse Digital Menu</span>
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </RestaurantCta>
                </div>
              </motion.div>
            ) : (
              <form noValidate onSubmit={handleSubmit} className="space-y-6">
                <FormErrorSummary ref={errorSummaryRef} items={errorSummaryItems} />

                {/* Section I: Date, Time & Party Size */}
                <fieldset className="space-y-6 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 sm:p-8">
                  <legend className="px-2 font-[family-name:var(--font-display)] text-2xl font-normal text-[var(--text-primary)]">
                    I · Date, Time &amp; Party Size
                  </legend>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      id="res-date"
                      label="Dining Date"
                      required
                      error={fieldErrors.requestedDate}
                      description={`IST (${config.timezone}) · Open Tue–Sun up to ${config.advanceBookingDays} days ahead.`}
                    >
                      <Input
                        ref={dateInputRef}
                        id="res-date"
                        name="requestedDate"
                        type="date"
                        min={dateAvailability.minDate}
                        max={dateAvailability.maxDate}
                        value={requestedDate}
                        hasError={Boolean(fieldErrors.requestedDate)}
                        aria-describedby={
                          fieldErrors.requestedDate
                            ? 'res-date-error'
                            : 'res-date-description'
                        }
                        onChange={(e) => handleDateChange(e.target.value)}
                        className="min-h-[44px] min-w-0 tabular-nums"
                      />
                    </Field>

                    <Field
                      id="res-guests"
                      label="Number of Guests"
                      required
                      error={fieldErrors.guestCount}
                      description={`Standard dining tables seat ${config.minGuests}–${config.maxGuests} guests.`}
                    >
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label="Decrease guest count"
                          disabled={isGuestInteger && numericGuests <= config.minGuests}
                          onClick={() => adjustGuests(-1)}
                          className="min-h-[44px] min-w-[44px] shrink-0"
                        >
                          <Minus aria-hidden="true" />
                        </Button>
                        <Input
                          id="res-guests"
                          name="guestCount"
                          type="number"
                          inputMode="numeric"
                          min={config.minGuests}
                          max={config.maxGuests}
                          value={guestCountInput}
                          hasError={Boolean(fieldErrors.guestCount)}
                          aria-describedby={
                            fieldErrors.guestCount
                              ? 'res-guests-error'
                              : 'res-guests-description'
                          }
                          onChange={(e) => {
                            setGuestCountInput(e.target.value);
                            clearFieldError('guestCount');
                          }}
                          className="min-h-[44px] min-w-0 text-center font-medium tabular-nums"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label="Increase guest count"
                          disabled={isGuestInteger && numericGuests >= config.maxGuests}
                          onClick={() => adjustGuests(1)}
                          className="min-h-[44px] min-w-[44px] shrink-0"
                        >
                          <Plus aria-hidden="true" />
                        </Button>
                      </div>
                    </Field>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                    <span className="flex items-center gap-2">
                      <Users
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-[var(--accent-secondary)]"
                      />
                      Planning for {config.largeGroupThreshold}+ guests or a bespoke
                      table?
                    </span>
                    <Link
                      href={`/s/${businessSlug}/contact?category=large-group`}
                      className="font-medium text-[var(--accent-primary)] underline underline-offset-4 hover:text-[var(--accent-primary-hover)]"
                    >
                      Open Large Group Enquiry
                    </Link>
                  </div>

                  {/* Time Slots */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <Label htmlFor="res-time-group" required>
                        Preferred Seating Time ({config.timezoneLabel})
                      </Label>
                      <span className="text-xs text-[var(--text-muted)]">
                        Request window only — not live table availability
                      </span>
                    </div>

                    <AnimatePresence mode="wait">
                      {!dateAvailability.isAvailable ? (
                        <motion.div
                          key={`closed-${requestedDate}`}
                          initial={reduced ? false : { opacity: 0.4, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduced ? undefined : { opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          id="res-time-group"
                          tabIndex={-1}
                          role="status"
                          className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-secondary)]"
                        >
                          <p className="font-medium text-[var(--text-primary)]">
                            No seating requests available for{' '}
                            {dateAvailability.isValidFormat
                              ? formatRestaurantDateDisplay(
                                  requestedDate,
                                  config.timezone
                                )
                              : 'the selected date'}
                          </p>
                          <p className="text-xs leading-relaxed">
                            {dateAvailability.reason}
                          </p>
                          {requestedDate !== firstOpenDate ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleDateChange(firstOpenDate)}
                            >
                              Use Earliest Open Date (
                              {formatRestaurantDateDisplay(
                                firstOpenDate,
                                config.timezone
                              )}
                              )
                            </Button>
                          ) : null}
                        </motion.div>
                      ) : (
                        <motion.div
                          key={`open-${requestedDate}`}
                          initial={reduced ? false : { opacity: 0.6, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduced ? undefined : { opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          id="res-time-group"
                          tabIndex={-1}
                          role="radiogroup"
                          aria-label={`Preferred seating times for ${formatRestaurantDateDisplay(requestedDate, config.timezone)}`}
                          aria-invalid={Boolean(fieldErrors.timeSlot) || undefined}
                          aria-describedby={
                            fieldErrors.timeSlot ? 'res-time-error' : undefined
                          }
                          className="space-y-5 focus:outline-none"
                        >
                          {groupedSlots.map((group) => (
                            <div key={group.id} className="space-y-2">
                              <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.14em] text-[var(--accent-gold-ink)] uppercase">
                                {group.label}
                              </p>
                              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                                {group.slots.map((slot) => {
                                  const selected = effectiveTimeSlot === slot.value;
                                  return (
                                    <button
                                      key={slot.value}
                                      type="button"
                                      role="radio"
                                      aria-checked={selected}
                                      disabled={!slot.isAvailable}
                                      title={slot.unavailableReason}
                                      onClick={() => {
                                        setTimeSlot(slot.value);
                                        clearFieldError('timeSlot');
                                      }}
                                      className={cn(
                                        'relative min-h-[44px] cursor-pointer overflow-hidden rounded-[var(--radius-sm)] border px-3 font-[family-name:var(--font-mono)] text-xs font-medium whitespace-nowrap transition-colors tabular-nums',
                                        selected
                                          ? 'border-[#481923] text-[#F3E9D8]'
                                          : slot.isAvailable
                                            ? 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]'
                                            : 'cursor-not-allowed border-[var(--border-hairline)] bg-[var(--bg-muted)] text-[var(--text-disabled)] line-through opacity-70'
                                      )}
                                    >
                                      {selected ? (
                                        <motion.span
                                          layoutId="res-slot-active"
                                          transition={{
                                            duration: reduced ? 0 : 0.22,
                                            ease: [0.16, 1, 0.3, 1],
                                          }}
                                          className="absolute inset-0 bg-[#481923]"
                                        />
                                      ) : null}
                                      <span className="relative z-10">{slot.label}</span>
                                      {!slot.isAvailable ? (
                                        <span className="sr-only">
                                          {' '}
                                          — unavailable ({slot.unavailableReason})
                                        </span>
                                      ) : null}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}

                          {hasPastSameDaySlots ? (
                            <p className="text-xs text-[var(--text-muted)]">
                              Earlier slots today are disabled because same-day requests
                              require at least {config.sameDayLeadMinutes} minutes notice
                              in {config.timezoneLabel}.
                            </p>
                          ) : null}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {fieldErrors.timeSlot ? (
                      <p
                        id="res-time-error"
                        role="alert"
                        className="text-xs leading-relaxed font-medium text-[var(--status-destructive-fg)]"
                      >
                        {fieldErrors.timeSlot}
                      </p>
                    ) : null}
                  </div>
                </fieldset>

                {/* Section II: Guest Details */}
                <fieldset className="space-y-5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 sm:p-8">
                  <legend className="px-2 font-[family-name:var(--font-display)] text-2xl font-normal text-[var(--text-primary)]">
                    II · Guest Details (Use Fictional Details)
                  </legend>

                  <Field
                    id="res-name"
                    label="Guest Name"
                    required
                    error={fieldErrors.guestName}
                  >
                    <Input
                      id="res-name"
                      name="guestName"
                      type="text"
                      autoComplete="name"
                      maxLength={80}
                      placeholder="e.g., Devika Menon (Demo Name)"
                      value={guestName}
                      hasError={Boolean(fieldErrors.guestName)}
                      aria-describedby={
                        fieldErrors.guestName ? 'res-name-error' : undefined
                      }
                      onChange={(e) => {
                        setGuestName(e.target.value);
                        clearFieldError('guestName');
                      }}
                      className="min-h-[44px]"
                    />
                  </Field>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      id="res-phone"
                      label="Phone Number"
                      required
                      error={fieldErrors.guestPhone}
                      description="Indian 10-digit (+91) or +international format."
                    >
                      <Input
                        id="res-phone"
                        name="guestPhone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={22}
                        placeholder="+91 80 0000 0000"
                        value={guestPhone}
                        hasError={Boolean(fieldErrors.guestPhone)}
                        aria-describedby={
                          fieldErrors.guestPhone
                            ? 'res-phone-error'
                            : 'res-phone-description'
                        }
                        onChange={(e) => {
                          setGuestPhone(e.target.value);
                          clearFieldError('guestPhone');
                        }}
                        className="min-h-[44px] tabular-nums"
                      />
                    </Field>

                    <Field
                      id="res-email"
                      label="Email Address (Optional)"
                      error={fieldErrors.guestEmail}
                      description="Optional; no external email is sent."
                    >
                      <Input
                        id="res-email"
                        name="guestEmail"
                        type="email"
                        autoComplete="email"
                        maxLength={160}
                        placeholder="guest@example.com"
                        value={guestEmail}
                        hasError={Boolean(fieldErrors.guestEmail)}
                        aria-describedby={
                          fieldErrors.guestEmail
                            ? 'res-email-error'
                            : 'res-email-description'
                        }
                        onChange={(e) => {
                          setGuestEmail(e.target.value);
                          clearFieldError('guestEmail');
                        }}
                        className="min-h-[44px]"
                      />
                    </Field>
                  </div>
                </fieldset>

                {/* Section III: Occasion & Notes */}
                <fieldset className="space-y-5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 sm:p-8">
                  <legend className="px-2 font-[family-name:var(--font-display)] text-2xl font-normal text-[var(--text-primary)]">
                    III · Occasion &amp; Notes
                  </legend>

                  <Field
                    id="res-occasion"
                    label="Occasion (Optional)"
                    error={fieldErrors.occasion}
                  >
                    <Select
                      value={occasion}
                      onValueChange={(value) => {
                        setOccasion(value);
                        clearFieldError('occasion');
                      }}
                    >
                      <SelectTrigger
                        id="res-occasion"
                        hasError={Boolean(fieldErrors.occasion)}
                        aria-describedby={
                          fieldErrors.occasion ? 'res-occasion-error' : undefined
                        }
                        className="min-h-[44px]"
                      >
                        <SelectValue placeholder="Select an occasion (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No specific occasion</SelectItem>
                        {RESERVATION_OCCASION_ORDER.map((item) => (
                          <SelectItem key={item} value={item}>
                            {RESERVATION_OCCASION_LABELS[item]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field
                    id="res-requests"
                    label="Special Requests or Dietary Notes (Optional)"
                    error={fieldErrors.specialRequests}
                    description={`${specialRequests.length} / ${MAX_SPECIAL_REQUESTS_LENGTH} characters · High-chair, allergen, or courtyard seating preferences.`}
                  >
                    <Textarea
                      id="res-requests"
                      name="specialRequests"
                      rows={3}
                      maxLength={MAX_SPECIAL_REQUESTS_LENGTH}
                      placeholder="e.g., Courtyard table away from the door, or nut allergy note."
                      value={specialRequests}
                      hasError={Boolean(fieldErrors.specialRequests)}
                      aria-describedby={
                        fieldErrors.specialRequests
                          ? 'res-requests-error'
                          : 'res-requests-description'
                      }
                      onChange={(e) => {
                        setSpecialRequests(e.target.value);
                        clearFieldError('specialRequests');
                      }}
                    />
                  </Field>
                </fieldset>

                {/* Anchored Action Ledger Footer */}
                <div className="flex flex-col justify-between gap-4 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    Ephemeral validation only — never stored or transmitted.
                  </p>
                  <RestaurantCta
                    type="submit"
                    tone="primary"
                    size="lg"
                    isLoading={isSubmitting}
                    loadingText="Validating Request..."
                    className="w-full shrink-0 sm:w-auto"
                  >
                    <CalendarDays aria-hidden="true" />
                    <span>Request Table (Demonstration)</span>
                  </RestaurantCta>
                </div>
              </form>
            )}
          </div>

          {/* Right Sticky Service Schedule Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-20">
            <div className="space-y-5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <div className="space-y-1">
                <p className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.14em] text-[var(--accent-primary)] uppercase">
                  <Clock aria-hidden="true" className="size-3.5" />
                  <span>Service Windows ({config.timezoneLabel})</span>
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-normal text-[var(--text-primary)]">
                  Dining Room &amp; Coffee Hours
                </h2>
              </div>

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

              <Divider />

              <ul className="space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                <li>
                  <strong className="font-medium text-[var(--text-primary)]">
                    Monday Closure:
                  </strong>{' '}
                  Closed for weekly spice roasting and broth preparation.
                </li>
                <li>
                  <strong className="font-medium text-[var(--text-primary)]">
                    Same-Day Notice:
                  </strong>{' '}
                  Online requests require {config.sameDayLeadMinutes} minutes notice in
                  IST.
                </li>
                <li>
                  <strong className="font-medium text-[var(--text-primary)]">
                    Groups of {config.largeGroupThreshold}+:
                  </strong>{' '}
                  <Link
                    href={`/s/${businessSlug}/contact?category=large-group`}
                    className="text-[var(--accent-primary)] underline underline-offset-4"
                  >
                    Submit a group enquiry
                  </Link>
                  .
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
