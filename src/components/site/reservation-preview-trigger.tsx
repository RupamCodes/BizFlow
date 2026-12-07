'use client';

import { CalendarClock } from 'lucide-react';
import { RestaurantCta } from '@/components/site/restaurant-cta';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export interface ReservationPreviewTriggerProps {
  label: string;
  businessName: string;
  demoNote: string;
}

export function ReservationPreviewTrigger({
  label,
  businessName,
  demoNote,
}: ReservationPreviewTriggerProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <RestaurantCta tone="primary" className="w-full sm:w-auto">
          <CalendarClock aria-hidden="true" />
          <span>{label}</span>
        </RestaurantCta>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-[family-name:var(--font-display)] text-2xl font-normal">
            {businessName} — Table Reservations
          </DialogTitle>
          <DialogDescription>
            This homepage is a Phase 03A visual demonstration. No live booking is
            submitted from this preview.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          {demoNote}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="primary">Close Preview</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
