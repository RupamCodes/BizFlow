'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  CalendarClock,
  Globe,
  LayoutDashboard,
  Menu as MenuIcon,
  MessageSquareText,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { BizFlowBrand } from '@/components/dashboard/bizflow-brand';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ThemeScope, useThemeScope, type ThemeMode } from '@/components/ui/theme-scope';
import { cn } from '@/lib/cn';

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

const NAV_INDICES: Record<DashboardNavKey, string> = {
  overview: '01',
  menu: '02',
  reservations: '03',
  enquiries: '04',
  website: '05',
  settings: '06',
};

const GROUP_LABELS: Record<DashboardNavGroup, string> = {
  operations: 'Service Operations',
  configuration: 'Storefront & System',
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
  const parentScope = useThemeScope();
  const [localMode, setLocalMode] = React.useState<ThemeMode | null>(null);
  const [railCollapsed, setRailCollapsed] = React.useState(false);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const reduced = useReducedMotion();

  const resolvedMode: ThemeMode = localMode ?? (embedded ? parentScope.mode : 'light');

  const toggleAppearance = () => {
    setLocalMode((prev) => {
      const current = prev ?? (embedded ? parentScope.mode : 'light');
      return current === 'dark' ? 'light' : 'dark';
    });
  };

  const activeLabel =
    navItems.find((item) => item.key === activeKey)?.label ?? 'Overview';
  const trail = breadcrumbTrail ?? [activeLabel];

  const groupedNav = React.useMemo(() => {
    const operations = navItems.filter(
      (item) => (item.group ?? 'operations') === 'operations'
    );
    const configuration = navItems.filter((item) => item.group === 'configuration');
    return { operations, configuration };
  }, [navItems]);

  const renderNavList = (collapsed: boolean, mobile = false) => (
    <nav
      aria-label={mobile ? 'Mobile workspace navigation' : 'Workspace navigation'}
      className="flex-1 space-y-6 px-2.5 py-4"
    >
      {(
        [
          ['operations', groupedNav.operations],
          ['configuration', groupedNav.configuration],
        ] as const
      ).map(([groupKey, items]) =>
        items.length > 0 ? (
          <div key={groupKey} className="space-y-1">
            {!collapsed ? (
              <p className="px-2.5 pb-1 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase">
                {GROUP_LABELS[groupKey]}
              </p>
            ) : (
              <div
                aria-hidden="true"
                className="mx-auto my-2 h-px w-6 bg-[var(--border-subtle)]"
              />
            )}
            <ul className="space-y-0.5">
              {items.map((item) => {
                const Icon = NAV_ICONS[item.key];
                const isActive = item.key === activeKey;

                const inner = (
                  <>
                    {isActive && !mobile ? (
                      <motion.span
                        layoutId="workspace-rail-active"
                        transition={{
                          duration: reduced ? 0 : 0.2,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--bg-surface)] shadow-[var(--shadow-xs)]"
                      />
                    ) : null}
                    {isActive && !mobile ? (
                      <span
                        aria-hidden="true"
                        className="absolute top-2 bottom-2 left-0 z-10 w-[3px] rounded-r bg-[var(--accent-secondary)]"
                      />
                    ) : null}

                    <span className="relative z-10 flex min-w-0 flex-1 items-center gap-2.5">
                      <Icon
                        aria-hidden="true"
                        className={cn(
                          'size-4 shrink-0 transition-colors',
                          isActive
                            ? 'text-[var(--accent-primary)]'
                            : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                        )}
                      />
                      {!collapsed ? (
                        <span className="truncate font-medium">{item.label}</span>
                      ) : null}
                    </span>

                    {!collapsed && item.badge ? (
                      <span
                        className={cn(
                          'relative z-10 rounded-[var(--radius-sm)] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold tabular-nums',
                          isActive
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)]'
                            : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : !collapsed ? (
                      <span className="relative z-10 font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)] opacity-60">
                        {NAV_INDICES[item.key]}
                      </span>
                    ) : null}
                  </>
                );

                const itemClasses = cn(
                  'group relative flex w-full items-center justify-between gap-2 rounded-[var(--radius-md)] text-left text-[13px] transition-colors',
                  collapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5',
                  isActive
                    ? mobile
                      ? 'border border-[var(--accent-border)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      : 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                );

                return (
                  <li key={item.key}>
                    {item.href ? (
                      <Link
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        aria-label={
                          collapsed
                            ? `${item.label}${item.badge ? ` (${item.badge})` : ''}`
                            : undefined
                        }
                        title={collapsed ? item.label : undefined}
                        onClick={() => {
                          onSelectNav?.(item.key);
                          if (mobile) setMobileNavOpen(false);
                        }}
                        className={itemClasses}
                      >
                        {inner}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        aria-current={isActive ? 'page' : undefined}
                        title={collapsed ? item.label : undefined}
                        onClick={() => {
                          onSelectNav?.(item.key);
                          if (mobile) setMobileNavOpen(false);
                        }}
                        className={cn(itemClasses, 'cursor-pointer')}
                      >
                        {inner}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null
      )}
    </nav>
  );

  return (
    <ThemeScope
      theme="dashboard"
      mode={resolvedMode}
      className={cn(
        'flex min-h-dvh flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]',
        embedded &&
          'min-h-[42rem] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)]',
        className
      )}
    >
      {/* Contextual Top Command Strip (Hidden in Print) */}
      <header className="sticky top-0 z-30 flex h-[var(--topbar-height)] shrink-0 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 backdrop-blur-sm sm:px-6 print:hidden">
        <div className="flex min-w-0 items-center gap-3">
          {/* Mobile Drawer Trigger */}
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Open workspace navigation"
                className="lg:hidden"
              >
                <MenuIcon aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="flex w-72 flex-col bg-[var(--bg-rail)] p-0"
            >
              <SheetHeader className="border-b border-[var(--border-subtle)] px-4 py-4 text-left">
                <SheetTitle>
                  <BizFlowBrand subtitle="Atelier" />
                </SheetTitle>
                <SheetDescription>
                  {businessName} · {businessLocation}
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-1 flex-col overflow-y-auto">
                {renderNavList(false, true)}
              </div>
              <div className="border-t border-[var(--border-subtle)] p-4 text-xs text-[var(--text-muted)]">
                <p className="font-medium text-[var(--text-primary)]">
                  {accountDisplayName}
                </p>
                <p>{accountRoleLabel}</p>
              </div>
            </SheetContent>
          </Sheet>

          <Link href="/" aria-label="BizFlow home" className="shrink-0">
            <BizFlowBrand compact={false} />
          </Link>

          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-[var(--border-subtle)] sm:inline-block"
          />

          <div className="hidden min-w-0 items-center gap-2 sm:flex">
            <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
              {businessName}
            </span>
            <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
              / {trail.join(' / ')}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {headerActions}

          <button
            type="button"
            onClick={toggleAppearance}
            aria-pressed={resolvedMode === 'dark'}
            aria-label={
              resolvedMode === 'dark'
                ? 'Switch to ivory light mode'
                : 'Switch to graphite dark mode'
            }
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {resolvedMode === 'dark' ? (
              <>
                <Sun
                  className="size-3.5 text-[var(--accent-secondary)]"
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon
                  className="size-3.5 text-[var(--accent-primary)]"
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Collapsible Architectural Rail + Scrollable Content */}
      <div className="flex min-h-0 flex-1">
        {/* Desktop Collapsible Architectural Rail (Hidden in Print) */}
        <aside
          aria-label="Workspace rail"
          className={cn(
            'workspace-rail hidden shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-rail)] transition-[width] duration-200 lg:flex print:hidden',
            railCollapsed ? 'w-[68px]' : 'w-[var(--sidebar-width)]'
          )}
        >
          {/* Business Context Header */}
          <div
            className={cn(
              'border-b border-[var(--border-subtle)] px-3 py-3.5',
              railCollapsed && 'flex justify-center px-2'
            )}
          >
            {railCollapsed ? (
              <Avatar alt={businessName} fallback="SS" size="sm" />
            ) : (
              <div className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar alt={businessName} fallback="SS" size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      {businessName}
                    </p>
                    <p className="truncate text-[10px] text-[var(--text-muted)]">
                      {businessLocation}
                    </p>
                  </div>
                </div>
                {isDemoMode ? (
                  <span className="shrink-0 rounded-[var(--radius-sm)] bg-[var(--accent-secondary-subtle)] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[9px] font-semibold text-[var(--accent-secondary)] uppercase">
                    Demo
                  </span>
                ) : null}
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col overflow-y-auto">
            {renderNavList(railCollapsed, false)}
          </div>

          {/* Rail Collapse & Account Footer */}
          <div className="space-y-2 border-t border-[var(--border-subtle)] p-2.5">
            {!railCollapsed ? (
              <div className="rounded-[var(--radius-md)] px-2 py-1.5 text-[11px]">
                <p className="truncate font-medium text-[var(--text-primary)]">
                  {accountDisplayName}
                </p>
                <p className="truncate text-[var(--text-muted)]">{accountRoleLabel}</p>
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => setRailCollapsed((prev) => !prev)}
              aria-label={
                railCollapsed ? 'Expand workspace rail' : 'Collapse workspace rail'
              }
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              {railCollapsed ? (
                <PanelLeftOpen className="size-3.5" aria-hidden="true" />
              ) : (
                <>
                  <PanelLeftClose className="size-3.5" aria-hidden="true" />
                  <span>Collapse rail</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-[var(--container-dashboard)] flex-1 px-4 py-6 sm:px-8 sm:py-8 print:max-w-none print:p-0">
            {children}
          </main>

          <footer className="border-t border-[var(--border-subtle)] px-4 py-4 text-[11px] text-[var(--text-muted)] sm:px-8 print:hidden">
            <div className="mx-auto flex max-w-[var(--container-dashboard)] flex-wrap items-center justify-between gap-2">
              <span>BizFlow Hospitality Operations · {businessName}</span>
              <span className="font-[family-name:var(--font-mono)]">
                In-memory demonstration workspace · No live persistence
              </span>
            </div>
          </footer>
        </div>
      </div>
    </ThemeScope>
  );
}

export interface DashboardPageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
}

export function DashboardPageHeader({
  title,
  description,
  eyebrow,
  actions,
  as: Heading = 'h2',
  className,
}: DashboardPageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end lg:justify-between',
        className
      )}
    >
      <div className="min-w-0 space-y-1.5">
        {eyebrow ? (
          <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.12em] text-[var(--accent-secondary)] uppercase">
            {eyebrow}
          </p>
        ) : null}
        <Heading className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl">
          {title}
        </Heading>
        {description ? (
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
