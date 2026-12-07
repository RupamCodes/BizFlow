'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import {
  DashboardShell,
  type DashboardNavItem,
  type DashboardNavKey,
} from '@/components/dashboard/dashboard-shell';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { DashboardWorkspaceContext } from '@/modules/dashboard/types';

export interface DashboardAppShellProps {
  workspace: DashboardWorkspaceContext;
  navCounts: {
    menuItems: number;
    pendingReservations: number;
    newEnquiries: number;
  };
  children: React.ReactNode;
}

function resolveActiveKeyFromPathname(pathname: string): DashboardNavKey {
  if (pathname === '/dashboard') return 'overview';
  if (pathname.startsWith('/dashboard/menu')) return 'menu';
  if (pathname.startsWith('/dashboard/reservations')) return 'reservations';
  if (pathname.startsWith('/dashboard/enquiries')) return 'enquiries';
  if (pathname.startsWith('/dashboard/website')) return 'website';
  if (pathname.startsWith('/dashboard/settings')) return 'settings';
  return 'overview';
}

export function DashboardAppShell({
  workspace,
  navCounts,
  children,
}: DashboardAppShellProps) {
  const pathname = usePathname();
  const activeKey = resolveActiveKeyFromPathname(pathname);

  const navItems: readonly DashboardNavItem[] = [
    {
      key: 'overview',
      label: 'Overview',
      href: '/dashboard',
      group: 'operations',
    },
    {
      key: 'menu',
      label: 'Menu',
      href: '/dashboard/menu',
      badge: String(navCounts.menuItems),
      group: 'operations',
    },
    {
      key: 'reservations',
      label: 'Reservations',
      href: '/dashboard/reservations',
      badge: String(navCounts.pendingReservations),
      group: 'operations',
    },
    {
      key: 'enquiries',
      label: 'Enquiries',
      href: '/dashboard/enquiries',
      badge: String(navCounts.newEnquiries),
      group: 'operations',
    },
    {
      key: 'website',
      label: 'Website',
      href: '/dashboard/website',
      group: 'configuration',
    },
    {
      key: 'settings',
      label: 'Settings',
      href: '/dashboard/settings',
      group: 'configuration',
    },
  ];

  return (
    <DashboardShell
      businessName={workspace.businessName}
      businessLocation={workspace.businessTypeLabel}
      activeKey={activeKey}
      navItems={navItems}
      isDemoMode={workspace.isDemonstrationWorkspace}
      accountDisplayName={workspace.account.displayName}
      accountRoleLabel={workspace.account.roleLabel}
      headerActions={
        <>
          <StatusBadge variant="info" dot className="hidden md:inline-flex">
            Demo Mode (No Auth)
          </StatusBadge>
          <Button asChild variant="ghost" size="sm">
            <Link
              href={workspace.publicSitePath}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink aria-hidden="true" />
              <span className="hidden sm:inline">View Restaurant Website</span>
              <span className="sm:hidden">View Site</span>
            </Link>
          </Button>
        </>
      }
    >
      {children}
    </DashboardShell>
  );
}
