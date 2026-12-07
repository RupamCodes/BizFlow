'use client';

import * as React from 'react';
import {
  CalendarClock,
  Globe,
  LayoutDashboard,
  Menu as MenuIcon,
  MessageSquareText,
  Settings,
  UtensilsCrossed,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { Avatar } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

export type DashboardNavKey =
  'overview' | 'menu' | 'reservations' | 'enquiries' | 'website' | 'settings';

export interface DashboardNavItem {
  key: DashboardNavKey;
  label: string;
  badge?: string;
}

export const DEFAULT_DASHBOARD_NAV_ITEMS: readonly DashboardNavItem[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'menu', label: 'Menu' },
  { key: 'reservations', label: 'Reservations' },
  { key: 'enquiries', label: 'Enquiries' },
  { key: 'website', label: 'Website' },
  { key: 'settings', label: 'Settings' },
];

const NAV_ICONS: Record<DashboardNavKey, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  menu: UtensilsCrossed,
  reservations: CalendarClock,
  enquiries: MessageSquareText,
  website: Globe,
  settings: Settings,
};

export interface DashboardShellProps {
  businessName: string;
  businessLocation?: string;
  activeKey?: DashboardNavKey;
  onSelectNav?: (key: DashboardNavKey) => void;
  navItems?: readonly DashboardNavItem[];
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  embedded?: boolean;
  className?: string;
}

export function DashboardShell({
  businessName,
  businessLocation = 'Bengaluru',
  activeKey = 'overview',
  onSelectNav,
  navItems = DEFAULT_DASHBOARD_NAV_ITEMS,
  headerActions,
  children,
  embedded = false,
  className,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const initials = businessName
    .split(/\s+/)
    .filter((word) => word !== '&')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  const renderNavList = (closeOnSelect: boolean) => (
    <nav aria-label="Workspace navigation" className="flex flex-col gap-0.5 px-3 py-3">
      {navItems.map((item) => {
        const Icon = NAV_ICONS[item.key];
        const isActive = item.key === activeKey;

        return (
          <button
            key={item.key}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => {
              onSelectNav?.(item.key);
              if (closeOnSelect) {
                setMobileOpen(false);
              }
            }}
            className={cn(
              'flex h-9 w-full cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-2.5 text-sm transition-colors duration-[var(--duration-fast)]',
              isActive
                ? 'bg-[var(--accent-subtle)] font-medium text-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
            )}
          >
            <span className="flex items-center gap-2.5">
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span>{item.label}</span>
            </span>
            {item.badge ? (
              <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] tabular-nums">
                {item.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div
      className={cn(
        'flex w-full bg-[var(--bg-canvas)] text-[var(--text-primary)]',
        embedded
          ? 'min-h-[34rem] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)]'
          : 'min-h-dvh',
        className
      )}
    >
      {/* Desktop Sidebar */}
      <aside className="hidden w-[var(--sidebar-width)] shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:flex">
        <div className="flex h-[var(--topbar-height)] items-center justify-between border-b border-[var(--border-subtle)] px-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-6 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-primary)] font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-foreground)]">
              B
            </span>
            <span className="text-sm font-semibold tracking-tight">BizFlow</span>
          </div>
          <StatusBadge variant="neutral">Workspace</StatusBadge>
        </div>

        <div className="border-b border-[var(--border-subtle)] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Avatar alt={businessName} fallback={initials || 'BF'} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                {businessName}
              </p>
              <p className="truncate text-xs text-[var(--text-muted)]">
                {businessLocation}
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNavList(false)}</div>

        <div className="border-t border-[var(--border-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
          Foundation shell preview
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[var(--topbar-height)] items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Open workspace navigation"
                  className="lg:hidden"
                >
                  <MenuIcon />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0">
                <SheetHeader className="border-b border-[var(--border-subtle)] px-4 py-4">
                  <SheetTitle>{businessName}</SheetTitle>
                  <SheetDescription>BizFlow workspace navigation</SheetDescription>
                </SheetHeader>
                {renderNavList(true)}
              </SheetContent>
            </Sheet>
            <span className="truncate text-xs font-medium text-[var(--text-muted)]">
              {businessName}
            </span>
            <span aria-hidden="true" className="text-[var(--border-strong)]">
              /
            </span>
            <span className="truncate text-sm font-medium text-[var(--text-primary)] capitalize">
              {activeKey}
            </span>
          </div>

          {headerActions ? (
            <div className="flex shrink-0 items-center gap-2">{headerActions}</div>
          ) : null}
        </header>

        <div className="flex-1 p-4 sm:p-6">
          <div className="mx-auto w-full max-w-[var(--container-dashboard)]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export interface DashboardPageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function DashboardPageHeader({
  title,
  description,
  actions,
  className,
}: DashboardPageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-end sm:justify-between',
        className
      )}
    >
      <div className="min-w-0 space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          {title}
        </h2>
        {description ? (
          <p className="text-sm text-[var(--text-secondary)]">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
