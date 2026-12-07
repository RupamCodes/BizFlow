import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DashboardAppShell } from '@/components/dashboard/dashboard-app-shell';
import { MenuDemoStateProvider } from '@/components/dashboard/menu-demo-state-provider';
import { getDashboardOverview } from '@/modules/dashboard/queries';
import { getRestaurantMenu } from '@/modules/menu/queries';

export const metadata: Metadata = {
  title: {
    default: 'Operational Overview — BizFlow',
    template: '%s — BizFlow',
  },
  description:
    'Demonstration operational workspace for managing the Saffron & Salt restaurant catalog, booking queue, and website surfaces.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function DashboardRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const overview = getDashboardOverview();
  if (!overview) {
    notFound();
  }

  const initialMenu = getRestaurantMenu(overview.workspace.businessSlug);
  if (!initialMenu) {
    notFound();
  }

  return (
    <MenuDemoStateProvider initialMenu={initialMenu}>
      <DashboardAppShell
        workspace={overview.workspace}
        navCounts={{
          menuItems: overview.metrics.totalMenuItems,
          pendingReservations: overview.metrics.pendingReservationsCount,
          newEnquiries: overview.metrics.newEnquiriesCount,
        }}
      >
        {children}
      </DashboardAppShell>
    </MenuDemoStateProvider>
  );
}
