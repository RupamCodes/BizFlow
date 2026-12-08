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
import { motion, useReducedMotion } from 'motion/react';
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
import { cn } from '@/lib/cn';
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
  const [selectedPeriodId, setSelectedPeriodId] = React.useState<string>('');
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
  const confirmationCardRef = React.useRef<HTMLDivElement | null>(null);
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

  const activePeriodId = React.useMemo(() => {
    if (groupedSlots.some((g) => g.id === selectedPeriodId)) {
      return selectedPeriodId;
    }
    const firstWithAvailable = groupedSlots.find((g) =>
      g.slots.some((s) => s.isAvailable)
    );
    return firstWithAvailable?.id ?? groupedSlots[0]?.id ?? '';
  }, [groupedSlots, selectedPeriodId]);

  const activePeriodGroup = React.useMemo(
    () => groupedSlots.find((g) => g.id === activePeriodId) ?? null,
    [groupedSlots, activePeriodId]
  );

  const effectiveTimeSlot = React.useMemo(
    () =>
      slotsForDate.some((slot) => slot.value === timeSlot && slot.isAvailable)
        ? timeSlot
        : '',
    [slotsForDate, timeSlot]
  );

  const selectedSlotOption = React.useMemo(
    () => slotsForDate.find((slot) => slot.value === effectiveTimeSlot) ?? null,
    [slotsForDate, effectiveTimeSlot]
  );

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

  const clearFieldError = (key: keyof ReservationFieldErrors) => {
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const handleDateChange = (nextDate: string) => {
    setRequestedDate(nextDate);
    const nextSlots = getTimeSlotsForDate(nextDate, config, referenceNow);
    if (!nextSlots.some((slot) => slot.value === timeSlot && slot.isAvailable)) {
      setTimeSlot('');
    }
    clearFieldError('requestedDate');
    clearFieldError('timeSlot');
  };

  const handleSelectPeriod = (periodId: string) => {
    setSelectedPeriodId(periodId);
    const chosenGroup = groupedSlots.find((g) => g.id === periodId);
    if (chosenGroup && !chosenGroup.slots.some((s) => s.value === timeSlot)) {
      setTimeSlot('');
    }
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

  const handleFillDemo = () => {
    const demoDate = firstOpenDate;
    const demoSlots = getTimeSlotsForDate(demoDate, config, referenceNow);
    const demoSlot = demoSlots.find((s) => s.isAvailable)?.value ?? '';
    const demoPeriodGroup = demoSlots.find((s) => s.value === demoSlot);

    setRequestedDate(demoDate);
    setSelectedPeriodId(demoPeriodGroup?.periodId ?? '');
    setTimeSlot(demoSlot);
    setGuestCountInput('4');
    setGuestName('Devika Menon (Demo)');
    setGuestPhone('+91 80 0000 0000');
    setGuestEmail('demo@saffron-and-salt.example');
    setOccasion('birthday');
    setSpecialRequests('Window seat preferred, no peanuts');
    setFieldErrors({});
    setParamNotice(undefined);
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
    setRequestedDate(firstOpenDate);
    setSelectedPeriodId('');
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
    <main className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Compact Contemporary Split Opening */}
      <header className="border-b border-[#D8D2C7] bg-[#EFECE5] px-4 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto grid max-w-[var(--container-editorial)] gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-6">
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.85rem,6vw,4.75rem)] leading-[0.98] font-normal tracking-[-0.02em] text-[#141210]">
              Reserve a table.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-[#433E38]">
              Select your date and party size, choose morning coffee, lunch, or evening
              service, and enter guest details to validate your demonstration request in{' '}
              {config.timezoneLabel}.
            </p>
          </div>

          <figure className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-sm)] bg-[#141210] lg:col-span-6">
            <Image
              src={supportingImage.src}
              alt={supportingImage.alt}
              fill
              priority
              loading="eager"
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="photo-editorial-grade object-cover object-center"
            />
          </figure>
        </div>
      </header>

      {/* Main Progressive Booking Workspace */}
      <section id="guest-workflow" className="scroll-mt-24 px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto grid max-w-[var(--container-editorial)] grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          {/* Progressive Interactive Request Flow */}
          <div className="min-w-0 space-y-6">
            <DemoSubmissionDisclosure kind="reservation" />

            {paramNotice ? (
              <Alert variant="info" title="Notice">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>{paramNotice}</span>
                  <button
                    type="button"
                    onClick={() => setParamNotice(undefined)}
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
                key="reservation-confirmed"
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="scroll-mt-32 rounded-[var(--radius-md)] border border-[#C8C1B4] bg-[#FCFBF8] p-6 shadow-[var(--shadow-sm)] sm:p-10"
              >
                <div className="space-y-6">
                  <span className="inline-flex items-center rounded-full bg-[#641F2B] px-3.5 py-1 text-xs font-medium text-[#F8F6F0]">
                    Demonstration only — no live table held
                  </span>

                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-1.5 size-6 shrink-0 text-[#641F2B]"
                    />
                    <div className="space-y-2">
                      <h2
                        ref={confirmationHeadingRef}
                        tabIndex={-1}
                        className="scroll-mt-32 font-[family-name:var(--font-display)] text-3xl leading-[1.1] font-normal text-[#141210] focus:outline-none sm:text-4xl"
                      >
                        Demonstration reservation request validated.
                      </h2>
                      <p className="text-sm leading-relaxed text-[#433E38]">
                        Date rules, closure checks, and service windows were verified
                        locally in {config.timezoneLabel}. Below is your preview summary.
                      </p>
                    </div>
                  </div>

                  <Divider />

                  <dl className="divide-y divide-[#E5E0D7]">
                    <DemoSummaryRow
                      label="Reference Code"
                      value={submissionResult.summary.referenceCode}
                      mono
                    />
                    <DemoSummaryRow
                      label="Dining Date"
                      value={submissionResult.summary.formattedDate}
                    />
                    <DemoSummaryRow
                      label="Seating Window"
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
                  </dl>

                  <div className="rounded-[var(--radius-sm)] border border-[#DFC08F] bg-[#F8F0E2] px-4 py-3 text-sm leading-relaxed text-[#8A560B]">
                    No live booking was created, and no details entered here are saved or
                    sent to an operating restaurant.
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <RestaurantCta
                      type="button"
                      onClick={handleStartAnother}
                      className="rounded-[var(--radius-sm)] border-[#641F2B] bg-[#641F2B] text-[#F8F6F0] hover:bg-[#4E1721]"
                    >
                      Start Another Demonstration Request
                    </RestaurantCta>
                    <Button asChild variant="outline" size="md">
                      <Link href={`/s/${businessSlug}/menu`}>
                        <span>Browse Digital Menu</span>
                        <ArrowRight aria-hidden="true" className="size-4" />
                      </Link>
                    </Button>
                  </div>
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
                <motion.form
                  key="reservation-form"
                  initial={reduced ? false : { opacity: 0.75 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-8"
                >
                  <FormErrorSummary ref={errorSummaryRef} items={errorSummaryItems} />

                  {/* Step 01: Date & Party Size */}
                  <div className="space-y-6 rounded-[var(--radius-md)] border border-[#D8D2C7] bg-[#FCFBF8] p-6 sm:p-8">
                    <div className="flex items-baseline justify-between border-b border-[#E5E0D7] pb-4">
                      <h2 className="font-[family-name:var(--font-display)] text-2xl font-normal text-[#141210] sm:text-3xl">
                        1. Date &amp; Party Size
                      </h2>
                      <span className="text-xs text-[#6B645C] tabular-nums">
                        {config.minGuests}–{config.maxGuests} guests online
                      </span>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field
                        label="Dining Date"
                        id="res-date"
                        required
                        description={`${config.timezoneLabel} · Open Tue–Sun up to ${config.advanceBookingDays} days ahead.`}
                        error={fieldErrors.requestedDate}
                      >
                        <div className="relative">
                          <CalendarDays
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#6B645C]"
                          />
                          <Input
                            ref={dateInputRef}
                            id="res-date"
                            type="date"
                            value={requestedDate}
                            min={dateAvailability.minDate}
                            max={dateAvailability.maxDate}
                            aria-invalid={Boolean(fieldErrors.requestedDate)}
                            onChange={(e) => handleDateChange(e.target.value)}
                            className="h-11 border-[#C8C1B4] bg-[#F8F6F0] pl-10 tabular-nums"
                          />
                        </div>
                      </Field>

                      <Field
                        label="Number of Guests"
                        id="res-guests"
                        required
                        description={`Tables seat ${config.minGuests}–${config.maxGuests} guests.`}
                        error={fieldErrors.guestCount}
                      >
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustGuests(-1)}
                            disabled={isGuestInteger && numericGuests <= config.minGuests}
                            aria-label="Decrease guest count"
                            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[#C8C1B4] bg-[#F8F6F0] text-[#141210] transition-colors hover:bg-[#EFECE5] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Minus aria-hidden="true" className="size-4" />
                          </button>

                          <Input
                            id="res-guests"
                            type="number"
                            inputMode="numeric"
                            min={config.minGuests}
                            max={config.maxGuests}
                            value={guestCountInput}
                            aria-invalid={Boolean(fieldErrors.guestCount)}
                            onChange={(e) => {
                              setGuestCountInput(e.target.value);
                              clearFieldError('guestCount');
                            }}
                            className="h-11 border-[#C8C1B4] bg-[#F8F6F0] text-center font-medium tabular-nums"
                          />

                          <button
                            type="button"
                            onClick={() => adjustGuests(1)}
                            disabled={isGuestInteger && numericGuests >= config.maxGuests}
                            aria-label="Increase guest count"
                            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[#C8C1B4] bg-[#F8F6F0] text-[#141210] transition-colors hover:bg-[#EFECE5] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                      </Field>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[#D8D2C7] bg-[#EFECE5] px-4 py-3 text-sm">
                      <span className="flex items-center gap-2 text-[#433E38]">
                        <Users aria-hidden="true" className="size-4 text-[#641F2B]" />
                        <span>Planning for 9+ guests or a private buyout?</span>
                      </span>
                      <Link
                        href={`/s/${businessSlug}/contact?category=private-dining`}
                        className="font-medium text-[#641F2B] underline underline-offset-4 hover:text-[#4E1721]"
                      >
                        Open Large Group Enquiry
                      </Link>
                    </div>

                    {!dateAvailability.isAvailable ? (
                      <Alert variant="warning" title="No online bookings for this date">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span>{dateAvailability.reason}</span>
                          {firstOpenDate !== requestedDate ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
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
                        </div>
                      </Alert>
                    ) : null}
                  </div>

                  {/* Step 02 & 03: Progressive Service Period Selector -> Focused Time Slots */}
                  <div className="space-y-6 rounded-[var(--radius-md)] border border-[#D8D2C7] bg-[#FCFBF8] p-6 sm:p-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5E0D7] pb-4">
                      <h2 className="font-[family-name:var(--font-display)] text-2xl font-normal text-[#141210] sm:text-3xl">
                        2. Service &amp; Seating Time
                      </h2>
                      <span className="text-xs text-[#6B645C]">
                        Choose morning, lunch, or evening service first
                      </span>
                    </div>

                    {dateAvailability.isAvailable && groupedSlots.length > 0 ? (
                      <div className="space-y-6">
                        {/* Step 2: Select Morning, Lunch or Evening Service */}
                        <div
                          role="tablist"
                          aria-label="Service periods"
                          className="grid gap-2.5 sm:grid-cols-3"
                        >
                          {groupedSlots.map((group) => {
                            const active = group.id === activePeriodId;
                            const availableCount = group.slots.filter(
                              (s) => s.isAvailable
                            ).length;
                            return (
                              <button
                                key={group.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => handleSelectPeriod(group.id)}
                                className={cn(
                                  'cursor-pointer rounded-[var(--radius-sm)] border p-3.5 text-left transition-colors',
                                  active
                                    ? 'border-[#641F2B] bg-[#641F2B] text-[#F8F6F0]'
                                    : 'border-[#D8D2C7] bg-[#F8F6F0] text-[#141210] hover:border-[#641F2B]'
                                )}
                              >
                                <p className="text-sm font-medium">{group.label}</p>
                                <p
                                  className={cn(
                                    'mt-1 text-xs',
                                    active ? 'text-[#F8F6F0]/80' : 'text-[#6B645C]'
                                  )}
                                >
                                  {availableCount}{' '}
                                  {availableCount === 1 ? 'time window' : 'time windows'}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        {/* Step 3: Focused Slots ONLY for the chosen service */}
                        {activePeriodGroup ? (
                          <div id="res-time-group" tabIndex={-1} className="space-y-3">
                            <p className="text-sm font-medium text-[#141210]">
                              Available {activePeriodGroup.label} Times (
                              {config.timezoneLabel})
                            </p>
                            <div
                              role="radiogroup"
                              aria-label={`${activePeriodGroup.label} times`}
                              className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                            >
                              {activePeriodGroup.slots.map((slot) => {
                                const selected = effectiveTimeSlot === slot.value;
                                return (
                                  <button
                                    key={slot.value}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    disabled={!slot.isAvailable}
                                    onClick={() => {
                                      setTimeSlot(slot.value);
                                      clearFieldError('timeSlot');
                                    }}
                                    className={cn(
                                      'relative flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border px-3 text-sm font-medium tabular-nums transition-colors',
                                      !slot.isAvailable
                                        ? 'cursor-not-allowed border-[#E5E0D7] bg-[#EFECE5] text-[#A39B91] line-through'
                                        : selected
                                          ? 'cursor-pointer border-[#641F2B] bg-[#641F2B] text-[#F8F6F0]'
                                          : 'cursor-pointer border-[#C8C1B4] bg-[#F8F6F0] text-[#141210] hover:border-[#641F2B]'
                                    )}
                                  >
                                    {slot.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ) : null}

                        {fieldErrors.timeSlot ? (
                          <p
                            role="alert"
                            className="text-xs font-medium text-[var(--status-destructive-fg)]"
                          >
                            {fieldErrors.timeSlot}
                          </p>
                        ) : null}

                        {hasPastSameDaySlots ? (
                          <p className="text-xs text-[#6B645C]">
                            Greyed slots fall within the {config.sameDayLeadMinutes}
                            -minute same-day notice window in {config.timezoneLabel}.
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      <p className="text-sm text-[#6B645C]">
                        Choose an open Tuesday–Sunday date above to view available service
                        periods.
                      </p>
                    )}
                  </div>

                  {/* Step 04 & 05: Guest Details & Request Review */}
                  <div className="space-y-6 rounded-[var(--radius-md)] border border-[#D8D2C7] bg-[#FCFBF8] p-6 sm:p-8">
                    <div className="border-b border-[#E5E0D7] pb-4">
                      <h2 className="font-[family-name:var(--font-display)] text-2xl font-normal text-[#141210] sm:text-3xl">
                        3. Guest Details &amp; Request Review
                      </h2>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field
                        label="Guest Name"
                        id="res-name"
                        required
                        error={fieldErrors.guestName}
                        className="sm:col-span-2"
                      >
                        <Input
                          id="res-name"
                          type="text"
                          autoComplete="name"
                          placeholder="e.g., Devika Menon (Demo Name)"
                          value={guestName}
                          aria-invalid={Boolean(fieldErrors.guestName)}
                          onChange={(e) => {
                            setGuestName(e.target.value);
                            clearFieldError('guestName');
                          }}
                          className="h-11 border-[#C8C1B4] bg-[#F8F6F0]"
                        />
                      </Field>

                      <Field
                        label="Phone Number"
                        id="res-phone"
                        required
                        description="Indian mobile (+91) or fictional demo digits."
                        error={fieldErrors.guestPhone}
                      >
                        <Input
                          id="res-phone"
                          type="tel"
                          autoComplete="tel"
                          placeholder="+91 80 0000 0000"
                          value={guestPhone}
                          aria-invalid={Boolean(fieldErrors.guestPhone)}
                          onChange={(e) => {
                            setGuestPhone(e.target.value);
                            clearFieldError('guestPhone');
                          }}
                          className="h-11 border-[#C8C1B4] bg-[#F8F6F0] tabular-nums"
                        />
                      </Field>

                      <Field
                        label="Email Address (Optional)"
                        id="res-email"
                        description="Demo example format: guest@example.com"
                        error={fieldErrors.guestEmail}
                      >
                        <Input
                          id="res-email"
                          type="email"
                          autoComplete="email"
                          placeholder="guest@example.com"
                          value={guestEmail}
                          aria-invalid={Boolean(fieldErrors.guestEmail)}
                          onChange={(e) => {
                            setGuestEmail(e.target.value);
                            clearFieldError('guestEmail');
                          }}
                          className="h-11 border-[#C8C1B4] bg-[#F8F6F0]"
                        />
                      </Field>

                      <div className="space-y-1.5">
                        <Label htmlFor="res-occasion">Occasion (Optional)</Label>
                        <Select
                          value={occasion}
                          onValueChange={(val) => {
                            setOccasion(val);
                            clearFieldError('occasion');
                          }}
                        >
                          <SelectTrigger
                            id="res-occasion"
                            aria-label="Occasion"
                            className="h-11 border-[#C8C1B4] bg-[#F8F6F0]"
                          >
                            <SelectValue placeholder="Standard dining table" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Standard dining table</SelectItem>
                            {RESERVATION_OCCASION_ORDER.map((key) => (
                              <SelectItem key={key} value={key}>
                                {RESERVATION_OCCASION_LABELS[key]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <Field
                        label="Dietary or Seating Notes (Optional)"
                        id="res-requests"
                        description={`${specialRequests.length}/${MAX_SPECIAL_REQUESTS_LENGTH} characters`}
                        error={fieldErrors.specialRequests}
                        className="sm:col-span-2"
                      >
                        <Textarea
                          id="res-requests"
                          rows={3}
                          maxLength={MAX_SPECIAL_REQUESTS_LENGTH}
                          placeholder="Quiet veranda table, high-chair note, or Jain/allergen considerations..."
                          value={specialRequests}
                          aria-invalid={Boolean(fieldErrors.specialRequests)}
                          onChange={(e) => {
                            setSpecialRequests(e.target.value);
                            clearFieldError('specialRequests');
                          }}
                          className="border-[#C8C1B4] bg-[#F8F6F0]"
                        />
                      </Field>
                    </div>

                    {/* Compact Pre-Submission Review Strip */}
                    <div className="rounded-[var(--radius-sm)] border border-[#D8D2C7] bg-[#EFECE5] px-4 py-3 text-sm text-[#433E38]">
                      <strong className="font-medium text-[#141210]">
                        Request review:
                      </strong>{' '}
                      {requestedDate
                        ? formatRestaurantDateDisplay(requestedDate, config.timezone)
                        : 'Select date'}{' '}
                      ·{' '}
                      {selectedSlotOption
                        ? `${selectedSlotOption.label} (${selectedSlotOption.periodLabel})`
                        : 'Select seating time'}{' '}
                      · {guestCountInput || '2'}{' '}
                      {Number(guestCountInput) === 1 ? 'guest' : 'guests'}
                    </div>
                  </div>

                  {/* Clean Anchored Submit Action */}
                  <div className="flex flex-col gap-4 rounded-[var(--radius-md)] border border-[#D8D2C7] bg-[#EFECE5] p-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-[#433E38]">
                      Local demonstration validation only — no table is reserved.
                    </p>
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      isLoading={isSubmitting}
                      className="rounded-[var(--radius-sm)] bg-[#641F2B] text-[#F8F6F0] hover:bg-[#4E1721]"
                    >
                      <CalendarDays aria-hidden="true" className="size-4" />
                      <span>Confirm Request (Demo)</span>
                    </Button>
                  </div>
                </motion.form>
              </>
            )}
          </div>

          {/* Right Compact Summary & Opening Hours Column */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            <div className="space-y-4 rounded-[var(--radius-md)] border border-[#D8D2C7] bg-[#EFECE5] p-6">
              <div className="flex items-center gap-2 text-sm font-medium text-[#641F2B]">
                <Clock aria-hidden="true" className="size-4" />
                <span>Service Windows ({config.timezoneLabel})</span>
              </div>

              <h2 className="font-[family-name:var(--font-display)] text-2xl font-normal text-[#141210]">
                Dining &amp; Coffee Hours
              </h2>

              <dl className="divide-y divide-[#D8D2C7] text-sm">
                {hours.map((row) => (
                  <div
                    key={row.days}
                    className="flex items-baseline justify-between py-2.5"
                  >
                    <dt className="font-medium text-[#141210]">{row.days}</dt>
                    <dd className="text-[#433E38] tabular-nums">{row.hours}</dd>
                  </div>
                ))}
              </dl>

              <Divider />

              <div className="space-y-2 text-xs leading-relaxed text-[#6B645C]">
                <p>
                  <strong className="text-[#141210]">Monday Closure:</strong> Closed for
                  weekly spice roasting and broth preparation.
                </p>
                <p>
                  <strong className="text-[#141210]">Same-Day Notice:</strong> Requests
                  require {config.sameDayLeadMinutes} minutes advance notice in IST.
                </p>
                <p>
                  <strong className="text-[#141210]">Walk-Ins:</strong> Coffee bar seats
                  open all afternoon without booking.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
