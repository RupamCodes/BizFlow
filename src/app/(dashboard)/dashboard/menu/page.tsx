import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DashboardPreviewDestination } from '@/components/dashboard/dashboard-preview-destination';
import { getDashboardSectionPreview } from '@/modules/dashboard/queries';

export const metadata: Metadata = {
  title: 'Menu Management Preview',
};

export default function DashboardMenuPreviewPage() {
  const preview = getDashboardSectionPreview('menu');
  if (!preview) {
    notFound();
  }

  return <DashboardPreviewDestination preview={preview} />;
}
