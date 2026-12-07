import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DashboardPreviewDestination } from '@/components/dashboard/dashboard-preview-destination';
import { getDashboardSectionPreview } from '@/modules/dashboard/queries';

export const metadata: Metadata = {
  title: 'Enquiries Preview',
};

export default function DashboardEnquiriesPreviewPage() {
  const preview = getDashboardSectionPreview('enquiries');
  if (!preview) {
    notFound();
  }

  return <DashboardPreviewDestination preview={preview} />;
}
