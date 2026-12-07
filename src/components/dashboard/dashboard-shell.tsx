'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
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
import { BizFlowBrand } from '@/components/dashboard/bizflow-brand';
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

export type DashboardNavGroup = 'operations' | 'configuration';

export interface DashboardNavItem {
  key: DashboardNavKey;
  label: string;
  href?: string;
  badge?: string;
  group?: DashboardNavGroup;
}

export const DEFAULT_DASHBOARD_NAV_ITEMS: readonly DashboardNavItem[] = [
  { key: 'overview', label: 'Overview', group: 'operations' },
  { key: 'menu', label: 'Menu', group: 'operations' },
  { key: 'reservations', label: 'Reservations', group: 'operations' },
  { key: 'enquiries', label: 'Enquiries', group: 'operations' },
  { key: 'website', label: 'Website', group: 'configuration' },
  { key: 'settings', label: 'Settings', group: 'configuration' },
];

const NAV_ICONS: Record<DashboardNavKey, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  menu: UtensilsCrossed,
  reservations: CalendarClock,
  enquiries: MessageSquareText,
  website: Globe,
  settings: Settings,
};

const GROUP_LABELS: Record<DashboardNavGroup, string> = {
  operations: 'Operations',
  configuration: 'Presence & Workspace',
};

export interface DashboardShellProps {
  businessName: string;
  businessLocation?: string;
  activeKey?: DashboardNavKey;
  breadcrumbTrail?: readonly string[];
  onSelectNav?: (key: DashboardNavKey) => void;
  navItems?: readonly DashboardNavItem[];
  isDemoMode?: boolean;
  accountDisplayName?: string;
  accountRoleLabel?: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  embedded?: boolean;
  className?: string;
}

export function DashboardShell({
  businessName,
  businessLocation = 'Bengaluru',
  activeKey = 'overview',
  breadcrumbTrail,
  onSelectNav,
  navItems = DEFAULT_DASHBOARD_NAV_ITEMS,
  isDemoMode = true,
  accountDisplayName = 'Demonstration Operator',
  accountRoleLabel = 'Preview Workspace',
  headerActions,
  children,
  embedded = false,
  className,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const reduceMotion = useReducedMotion();

  const activeItem = navItems.find((item) => item.key === activeKey);
  const activeLabel = activeItem?.label ?? activeKey;
  const resolvedBreadcrumbs =
    breadcrumbTrail && breadcrumbTrail.length > 0 ? breadcrumbTrail : [activeLabel];

  const initials = businessName
    .split(/\s+/)
    .filter((word) => word !== '&')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  const groupedSections = React.useMemo(() => {
    const operations = navItems.filter(
      (item) => (item.group ?? 'operations') === 'operations'
    );
    const configuration = navItems.filter((item) => item.group === 'configuration');
    const sections: Array<{
      group: DashboardNavGroup;
      items: readonly DashboardNavItem[];
    }> = [];
    if (operations.length > 0) {
      sections.push({ group: 'operations', items: operations });
    }
    if (configuration.length > 0) {
      sections.push({ group: 'configuration', items: configuration });
    }
    return sections;
  }, [navItems]);

  const renderNavItem = (item: DashboardNavItem, closeOnSelect: boolean) => {
    const Icon = NAV_ICONS[item.key];
    const isActive = item.key === activeKey;

    const classes = cn(
      'dashboard-nav-item group relative flex min-h-[var(--control-md)] w-full cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-2.5 py-2 text-sm transition-[background-color,color,transform] duration-[var(--motion-ui)] ease-[var(--ease-out-expo)]',
      closeOnSelect && 'min-h-[var(--control-touch)]',
      isActive
        ? 'dashboard-nav-item-active font-medium text-[var(--accent-primary)]'
        : 'text-[var(--text-secondary)] hover:translate-x-0.5 hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
    );

    const inner = (
      <>
        <span className="flex min-w-0 items-center gap-2.5">
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          <span className="truncate">{item.label}</span>
        </span>
        {item.badge ? (
          <span
            className={cn(
              'rounded-[var(--radius-sm)] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] leading-none tabular-nums',
              isActive
                ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)]'
                : 'text-[var(--text-muted)]'
            )}
          >
            {item.badge}
          </span>
        ) : null}
      </>
    );

    if (item.href) {
      return (
        <Link
          key={item.key}
          href={item.href}
          aria-current={isActive ? 'page' : undefined}
          onClick={() => {
            onSelectNav?.(item.key);
            if (closeOnSelect) {
              setMobileOpen(false);
            }
          }}
          className={classes}
        >
          {inner}
        </Link>
      );
    }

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
        className={classes}
      >
        {inner}
      </button>
    );
  };

  const renderSidebarBody = (closeOnSelect: boolean) => (
    <>
      <div className="border-b border-[var(--border-subtle)] px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <Avatar alt={businessName} fallback={initials || 'BF'} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[var(--text-primary)]">
              {businessName}
            </p>
            <p className="truncate text-xs text-[var(--text-muted)]">
              {businessLocation}
            </p>
          </div>
        </div>
        {isDemoMode ? (
          <div className="mt-2.5 flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-[11px] text-[var(--text-secondary)]">
            <span className="truncate">Demonstration workspace</span>
            <span className="font-[family-name:var(--font-mono)] text-[10px] font-medium text-[var(--accent-primary)] uppercase">
              Demo
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3">
        <nav
          aria-label={
            closeOnSelect ? 'Mobile workspace navigation' : 'Workspace navigation'
          }
          className="space-y-5"
        >
          {groupedSections.map((section) => (
            <div key={section.group} className="space-y-1">
              <p className="px-2.5 pb-1 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                {GROUP_LABELS[section.group]}
              </p>
              <div className="flex flex-col gap-0.5">
                {section.items.map((item) => renderNavItem(item, closeOnSelect))}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-[var(--border-subtle)] px-4 py-3">
        <p className="truncate text-xs font-medium text-[var(--text-primary)]">
          {accountDisplayName}
        </p>
        <p className="truncate text-[11px] text-[var(--text-muted)]">
          {accountRoleLabel}
        </p>
      </div>
    </>
  );

  return (
    <div
      className={cn(
        'dashboard-shell flex w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] print:block print:min-h-0 print:bg-white',
        embedded
          ? 'min-h-[34rem] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)]'
          : 'min-h-dvh',
        className
      )}
    >
      {/* Persistent Desktop Sidebar */}
      <aside
        aria-label="Workspace sidebar"
        className="dashboard-rail hidden w-[var(--sidebar-width)] shrink-0 flex-col lg:sticky lg:top-0 lg:flex lg:h-dvh print:hidden"
      >
        <div className="flex h-[var(--topbar-height)] items-center justify-between border-b border-white/10 px-4">
          <Link
            href={navItems[0]?.href ?? '/dashboard'}
            className="rounded-[var(--radius-sm)] focus-visible:outline-offset-4"
            aria-label="BizFlow — Operational Overview"
          >
            <BizFlowBrand />
          </Link>
          {isDemoMode ? <StatusBadge variant="neutral">Preview</StatusBadge> : null}
        </div>

        {renderSidebarBody(false)}
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-[var(--topbar-height)] items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 px-4 backdrop-blur-md sm:px-6 print:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Open workspace navigation"
                  className="min-h-[var(--control-touch)] min-w-[var(--control-touch)] lg:min-h-[var(--control-sm)] lg:min-w-[var(--control-sm)] lg:hidden"
                >
                  <MenuIcon />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col p-0">
                <SheetHeader className="border-b border-[var(--border-subtle)] px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <BizFlowBrand subtitle="Preview" />
                  </div>
                  <SheetTitle className="sr-only">
                    {businessName} — BizFlow Workspace
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Navigate between dashboard operations and workspace previews.
                  </SheetDescription>
                </SheetHeader>
                {renderSidebarBody(true)}
              </SheetContent>
            </Sheet>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2">
              <span className="hidden truncate text-xs font-medium text-[var(--text-muted)] sm:inline">
                {businessName}
              </span>
              {resolvedBreadcrumbs.map((segment, index) => {
                const isLast = index === resolvedBreadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${segment}-${index}`}>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'text-[var(--border-strong)]',
                        index === 0 ? 'hidden sm:inline' : 'inline'
                      )}
                    >
                      /
                    </span>
                    <span
                      className={cn(
                        'truncate text-sm',
                        isLast
                          ? 'font-medium text-[var(--text-primary)]'
                          : 'font-medium text-[var(--text-secondary)]'
                      )}
                    >
                      {segment}
                    </span>
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          {headerActions ? (
            <div className="flex shrink-0 items-center gap-2">{headerActions}</div>
          ) : null}
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 print:p-0">
          <motion.div
            key={resolvedBreadcrumbs.join('/')}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0.1 : 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto w-full max-w-[var(--container-dashboard)] print:max-w-none"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

export interface DashboardPageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
}

export function DashboardPageHeader({
  title,
  description,
  actions,
  as = 'h2',
  className,
}: DashboardPageHeaderProps) {
  const HeadingTag = as;
  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4 sm:flex-row sm:items-end sm:justify-between',
        className
      )}
    >
      <div className="min-w-0 space-y-1">
        <HeadingTag className="text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
          {title}
        </HeadingTag>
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
