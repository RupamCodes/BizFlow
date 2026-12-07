import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OperationalOverview } from '@/components/dashboard/operational-overview';
import { getDashboardOverview } from '@/modules/dashboard/queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Operational Overview',
};

export default function DashboardOverviewPage() {
  const overview = getDashboardOverview();
  if (!overview) {
    notFound();
  }

  return <OperationalOverview overview={overview} />;
}
