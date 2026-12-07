import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DashboardPreviewDestination } from '@/components/dashboard/dashboard-preview-destination';
import { getDashboardSectionPreview } from '@/modules/dashboard/queries';

export const metadata: Metadata = {
  title: 'Website Overview Preview',
};

export default function DashboardWebsitePreviewPage() {
  const preview = getDashboardSectionPreview('website');
  if (!preview) {
    notFound();
  }

  return <DashboardPreviewDestination preview={preview} />;
}
