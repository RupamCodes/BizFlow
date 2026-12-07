import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DashboardPreviewDestination } from '@/components/dashboard/dashboard-preview-destination';
import { getDashboardSectionPreview } from '@/modules/dashboard/queries';

export const metadata: Metadata = {
  title: 'Reservations Preview',
};

export default function DashboardReservationsPreviewPage() {
  const preview = getDashboardSectionPreview('reservations');
  if (!preview) {
    notFound();
  }

  return <DashboardPreviewDestination preview={preview} />;
}
