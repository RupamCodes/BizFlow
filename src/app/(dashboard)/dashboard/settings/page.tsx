import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DashboardPreviewDestination } from '@/components/dashboard/dashboard-preview-destination';
import { getDashboardSectionPreview } from '@/modules/dashboard/queries';

export const metadata: Metadata = {
  title: 'Workspace Settings Preview',
};

export default function DashboardSettingsPreviewPage() {
  const preview = getDashboardSectionPreview('settings');
  if (!preview) {
    notFound();
  }

  return <DashboardPreviewDestination preview={preview} />;
}
