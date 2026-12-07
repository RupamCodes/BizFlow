'use client';

import * as React from 'react';
import {
  Bell,
  CalendarClock,
  ChevronRight,
  ExternalLink,
  Eye,
  MoreHorizontal,
  Plus,
  Search,
  UtensilsCrossed,
} from 'lucide-react';
import { formatInrFromPaise } from '@/lib/currency';
import {
  DashboardPageHeader,
  DashboardShell,
  type DashboardNavKey,
} from '@/components/dashboard/dashboard-shell';
import {
  EditorialContainer,
  EditorialSection,
} from '@/components/site/editorial-container';
import { EditorialGrid, SectionHeading } from '@/components/site/editorial-grid';
import { MediaFrame } from '@/components/site/media-frame';
import { RestaurantCta } from '@/components/site/restaurant-cta';
import { RestaurantNav } from '@/components/site/restaurant-nav';
import { Alert } from '@/components/ui/alert';
import { Avatar } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Divider } from '@/components/ui/divider';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MetricDisplay } from '@/components/ui/metric';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Surface } from '@/components/ui/surface';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { TextLink } from '@/components/ui/text-link';
import { Textarea } from '@/components/ui/textarea';
import { ThemeScope, type ThemeMode, type ThemeName } from '@/components/ui/theme-scope';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export type PreviewView = 'tokens' | 'dashboard-shell' | 'restaurant-editorial';

export interface DesignSystemPreviewProps {
  initialTheme?: ThemeName;
  initialMode?: ThemeMode;
  initialView?: PreviewView;
}

const DASHBOARD_SWATCHES = [
  {
    name: 'Warm Ivory Canvas',
    token: '--bg-canvas',
    hexLight: '#F4F1EA',
    hexDark: '#0F1210',
  },
  {
    name: 'Surface Cream',
    token: '--bg-surface',
    hexLight: '#FCFAF6',
    hexDark: '#161A17',
  },
  { name: 'Mineral Rail', token: '--bg-rail', hexLight: '#E7E1D4', hexDark: '#131714' },
  {
    name: 'Stone Border',
    token: '--border-subtle',
    hexLight: '#DCD4C6',
    hexDark: '#28302B',
  },
  {
    name: 'Graphite Ink',
    token: '--text-primary',
    hexLight: '#141715',
    hexDark: '#F2EFE9',
  },
  {
    name: 'Botanical Forest',
    token: '--accent-primary',
    hexLight: '#1B4332',
    hexDark: '#72C496',
  },
];

const RESTAURANT_SWATCHES = [
  { name: 'Warm Ivory', token: '--bg-canvas', hex: '#F7F3EB' },
  { name: 'Linen Surface', token: '--bg-surface', hex: '#EEE8DC' },
  { name: 'Charcoal Botanical', token: '--bg-dark-editorial', hex: '#161D19' },
  { name: 'Graphite Ink', token: '--text-primary', hex: '#171917' },
  { name: 'Terracotta Saffron', token: '--accent-primary', hex: '#B84222' },
  { name: 'Botanical Forest', token: '--accent-secondary', hex: '#1B4332' },
];

const SPECIMEN_MENU = [
  {
    code: 'MENU-01',
    name: 'Malabar Pepper Crab Roast',
    category: 'Small Plates',
    dietary: 'Gluten-Free',
    pricePaise: 68000,
    status: 'Available' as const,
  },
  {
    code: 'MENU-02',
    name: 'Charred Aubergine & Sesame Bharta',
    category: 'Small Plates',
    dietary: 'Vegan · Jain option',
    pricePaise: 42000,
    status: 'Available' as const,
  },
  {
    code: 'MENU-03',
    name: 'Chikmagalur Single-Estate Filter Kaapi',
    category: 'Coffee & Chai',
    dietary: 'Vegetarian',
    pricePaise: 24000,
    status: 'Sold Out' as const,
  },
];

export function DesignSystemPreview({
  initialTheme = 'dashboard',
  initialMode = 'light',
  initialView = 'tokens',
}: DesignSystemPreviewProps) {
  const [theme, setTheme] = React.useState<ThemeName>(initialTheme);
  const [mode, setMode] = React.useState<ThemeMode>(initialMode);
  const [view, setView] = React.useState<PreviewView>(initialView);
  const [activeDashNav, setActiveDashNav] = React.useState<DashboardNavKey>('overview');
  const [activeSiteNav, setActiveSiteNav] = React.useState('menu');
  const [isLoadingDemo, setIsLoadingDemo] = React.useState(false);
  const [showErrorField, setShowErrorField] = React.useState(true);
  const [switchChecked, setSwitchChecked] = React.useState(true);
  const [checkboxChecked, setCheckboxChecked] = React.useState(true);
  const [partySize, setPartySize] = React.useState('4');

  const handleLoadingPreview = () => {
    setIsLoadingDemo(true);
    window.setTimeout(() => setIsLoadingDemo(false), 900);
  };

  return (
    <TooltipProvider delayDuration={200}>
      <ThemeScope theme={theme} mode={mode} className="min-h-dvh">
        {/* Development Preview Control Bar */}
        <div className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-[85rem] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
            <div className="flex items-center gap-3">
              <StatusBadge variant="accent" dot>
                Dev Preview
              </StatusBadge>
              <div>
                <h1 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                  BizFlow Design System
                </h1>
                <p className="text-xs text-[var(--text-muted)]">
                  Isolated theme &amp; component verification (/dev/design-system)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Theme scope selector"
                className="inline-flex rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setTheme('dashboard');
                    setMode('light');
                  }}
                  aria-pressed={theme === 'dashboard' && mode === 'light'}
                  className={`cursor-pointer rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors ${
                    theme === 'dashboard' && mode === 'light'
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  BizFlow Light
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTheme('dashboard');
                    setMode('dark');
                  }}
                  aria-pressed={theme === 'dashboard' && mode === 'dark'}
                  className={`cursor-pointer rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors ${
                    theme === 'dashboard' && mode === 'dark'
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  BizFlow Dark
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTheme('restaurant');
                    setMode('light');
                  }}
                  aria-pressed={theme === 'restaurant'}
                  className={`cursor-pointer rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors ${
                    theme === 'restaurant'
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Saffron &amp; Salt
                </button>
              </div>

              <div
                role="group"
                aria-label="Preview layout mode"
                className="inline-flex rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setView('tokens')}
                  aria-pressed={view === 'tokens'}
                  className={`cursor-pointer rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors ${
                    view === 'tokens'
                      ? 'bg-[var(--bg-muted)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Components
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTheme('dashboard');
                    setView('dashboard-shell');
                  }}
                  aria-pressed={view === 'dashboard-shell'}
                  className={`cursor-pointer rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors ${
                    view === 'dashboard-shell'
                      ? 'bg-[var(--bg-muted)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Dashboard Shell
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTheme('restaurant');
                    setMode('light');
                    setView('restaurant-editorial');
                  }}
                  aria-pressed={view === 'restaurant-editorial'}
                  className={`cursor-pointer rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors ${
                    view === 'restaurant-editorial'
                      ? 'bg-[var(--bg-muted)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Restaurant Layout
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* View 1: Full Component & Token Matrix */}
        {view === 'tokens' ? (
          <main className="mx-auto max-w-[85rem] space-y-12 px-4 py-10 sm:px-8">
            {/* Section: Color Palettes */}
            <section aria-labelledby="palette-heading" className="space-y-4">
              <div className="space-y-1">
                <p className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
                  01 / Colour Semantics
                </p>
                <h2
                  id="palette-heading"
                  className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight"
                >
                  {theme === 'restaurant'
                    ? 'Saffron & Salt Palette'
                    : `BizFlow Workspace Palette (${mode})`}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {theme === 'restaurant'
                  ? RESTAURANT_SWATCHES.map((swatch) => (
                      <Surface key={swatch.name} padding="sm" className="space-y-3">
                        <div
                          className="h-12 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)]"
                          style={{ backgroundColor: `var(${swatch.token})` }}
                        />
                        <div>
                          <p className="text-xs font-medium text-[var(--text-primary)]">
                            {swatch.name}
                          </p>
                          <p className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                            {swatch.hex}
                          </p>
                        </div>
                      </Surface>
                    ))
                  : DASHBOARD_SWATCHES.map((swatch) => (
                      <Surface key={swatch.name} padding="sm" className="space-y-3">
                        <div
                          className="h-12 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)]"
                          style={{ backgroundColor: `var(${swatch.token})` }}
                        />
                        <div>
                          <p className="text-xs font-medium text-[var(--text-primary)]">
                            {swatch.name}
                          </p>
                          <p className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                            {mode === 'dark' ? swatch.hexDark : swatch.hexLight}
                          </p>
                        </div>
                      </Surface>
                    ))}
              </div>
            </section>

            <Divider />

            {/* Section: Typography Scale */}
            <section aria-labelledby="typography-heading" className="space-y-5">
              <div className="space-y-1">
                <p className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
                  02 / Typography Hierarchy
                </p>
                <h2
                  id="typography-heading"
                  className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight"
                >
                  Display, Body &amp; Tabular Numerals
                </h2>
              </div>

              <Surface className="space-y-5">
                <div className="space-y-1">
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
                    Display / --font-display
                  </span>
                  <p className="font-[family-name:var(--font-display)] text-4xl leading-[1.08] tracking-tight sm:text-5xl">
                    Coastal spice, wood fire, and unhurried evenings.
                  </p>
                </div>
                <Divider />
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
                      Body Copy / --font-sans
                    </span>
                    <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                      Designed for calm clarity across both operational SaaS workflows and
                      warm editorial reading experiences without sacrificing legibility.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
                      Technical &amp; Pricing / --font-mono + tabular-nums
                    </span>
                    <div className="flex flex-wrap items-baseline gap-6 font-[family-name:var(--font-mono)] text-sm tabular-nums">
                      <span>RES-2048</span>
                      <span>19:30 IST</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {formatInrFromPaise(68000)}
                      </span>
                    </div>
                  </div>
                </div>
              </Surface>
            </section>

            <Divider />

            {/* Section: Actions & Overlays */}
            <section aria-labelledby="actions-heading" className="space-y-5">
              <div className="space-y-1">
                <p className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
                  03 / Actions &amp; Overlays
                </p>
                <h2
                  id="actions-heading"
                  className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight"
                >
                  Buttons, Links, Dialog, Sheet &amp; Dropdown
                </h2>
              </div>

              <Surface className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary">
                    <Plus />
                    Add Dish
                  </Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="destructive">Remove Item</Button>
                  <Button
                    variant="primary"
                    isLoading={isLoadingDemo}
                    loadingText="Saving..."
                    onClick={handleLoadingPreview}
                  >
                    Trigger Loading
                  </Button>
                  <Button variant="outline" disabled>
                    Disabled
                  </Button>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" size="icon" aria-label="Notifications">
                        <Bell />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Accessible tooltip via Radix</TooltipContent>
                  </Tooltip>
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <TextLink href="#actions-heading">Default link</TextLink>
                  <TextLink href="#actions-heading" variant="muted">
                    Muted link
                  </TextLink>
                  <TextLink href="#actions-heading" variant="editorial">
                    Editorial link
                  </TextLink>
                  <TextLink href="https://nextjs.org" external>
                    External reference
                  </TextLink>
                </div>

                <Divider />

                <div className="flex flex-wrap items-center gap-3">
                  {/* Accessible Dialog */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline">Open Dialog</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Confirm menu price update</DialogTitle>
                        <DialogDescription>
                          This modal demonstrates focus trapping, Escape dismissal, and
                          automatic theme inheritance inside a Radix Portal.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 text-xs text-[var(--text-secondary)]">
                        Malabar Pepper Crab Roast · {formatInrFromPaise(68000)}
                      </div>
                      <DialogFooter>
                        <DialogClose asChild>
                          <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <DialogClose asChild>
                          <Button variant="primary">Confirm</Button>
                        </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  {/* Accessible Slide-Over Drawer (Sheet) */}
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button variant="outline">Open Detail Drawer</Button>
                    </SheetTrigger>
                    <SheetContent side="right">
                      <SheetHeader>
                        <SheetTitle>Reservation RES-2048</SheetTitle>
                        <SheetDescription>
                          Slide-over detail drawer for inspecting bookings without losing
                          list context.
                        </SheetDescription>
                      </SheetHeader>
                      <div className="mt-6 space-y-4 text-sm">
                        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                          <span className="text-[var(--text-secondary)]">Status</span>
                          <StatusBadge variant="warning" dot>
                            Pending
                          </StatusBadge>
                        </div>
                        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                          <span className="text-[var(--text-secondary)]">Party Size</span>
                          <span className="font-[family-name:var(--font-mono)] tabular-nums">
                            4 Guests
                          </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                          <span className="text-[var(--text-secondary)]">Time Slot</span>
                          <span className="font-[family-name:var(--font-mono)] tabular-nums">
                            19:30 IST
                          </span>
                        </div>
                      </div>
                      <SheetFooter>
                        <SheetClose asChild>
                          <Button variant="outline">Close</Button>
                        </SheetClose>
                        <SheetClose asChild>
                          <Button variant="primary">Confirm Table</Button>
                        </SheetClose>
                      </SheetFooter>
                    </SheetContent>
                  </Sheet>

                  {/* Accessible Dropdown Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline">
                        Row Actions
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuLabel>Reservation Actions</DropdownMenuLabel>
                      <DropdownMenuItem>Mark Confirmed</DropdownMenuItem>
                      <DropdownMenuItem>Edit Seating Note</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem destructive>Decline Request</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </Surface>
            </section>

            <Divider />

            {/* Section: Form Controls */}
            <section aria-labelledby="forms-heading" className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1">
                  <p className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
                    04 / Form Controls
                  </p>
                  <h2
                    id="forms-heading"
                    className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight"
                  >
                    Inputs, Select, Toggles &amp; Validation States
                  </h2>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowErrorField((prev) => !prev)}
                >
                  {showErrorField ? 'Hide Validation Error' : 'Show Validation Error'}
                </Button>
              </div>

              <Surface>
                <div className="grid gap-6 md:grid-cols-2">
                  <Field
                    id="demo-guest-name"
                    label="Guest Name"
                    description="Primary contact for table confirmation."
                    required
                  >
                    <Input id="demo-guest-name" defaultValue="Aarav Mehta" />
                  </Field>

                  <Field
                    id="demo-guest-phone"
                    label="Mobile Number"
                    error={
                      showErrorField
                        ? 'Enter a valid 10-digit Indian mobile number.'
                        : undefined
                    }
                    required
                  >
                    <Input
                      id="demo-guest-phone"
                      defaultValue="98201"
                      hasError={showErrorField}
                      aria-describedby={
                        showErrorField ? 'demo-guest-phone-error' : undefined
                      }
                    />
                  </Field>

                  <Field id="demo-party-size" label="Party Size">
                    <Select value={partySize} onValueChange={setPartySize}>
                      <SelectTrigger id="demo-party-size">
                        <SelectValue placeholder="Select guests">
                          {partySize === '2'
                            ? '2 Guests'
                            : partySize === '4'
                              ? '4 Guests'
                              : partySize === '6'
                                ? '6 Guests'
                                : partySize === '8'
                                  ? "8 Guests (Chef's Table)"
                                  : undefined}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2">2 Guests</SelectItem>
                        <SelectItem value="4">4 Guests</SelectItem>
                        <SelectItem value="6">6 Guests</SelectItem>
                        <SelectItem value="8">8 Guests (Chef&apos;s Table)</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field id="demo-disabled" label="Disabled Input">
                    <Input id="demo-disabled" value="INR (India)" disabled />
                  </Field>

                  <Field
                    id="demo-notes"
                    label="Dietary & Seating Notes"
                    className="md:col-span-2"
                  >
                    <Textarea
                      id="demo-notes"
                      placeholder="Allergies, Jain preparation preferences, or courtyard seating..."
                    />
                  </Field>

                  <div className="flex flex-wrap items-center gap-6 md:col-span-2">
                    <div className="flex items-center gap-2.5">
                      <Checkbox
                        id="demo-checkbox"
                        checked={checkboxChecked}
                        onCheckedChange={(checked) =>
                          setCheckboxChecked(checked === true)
                        }
                      />
                      <Label htmlFor="demo-checkbox">Jain preparation available</Label>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Switch
                        id="demo-switch"
                        checked={switchChecked}
                        onCheckedChange={setSwitchChecked}
                      />
                      <Label htmlFor="demo-switch">
                        Dish available tonight ({switchChecked ? 'On' : '86’d'})
                      </Label>
                    </div>
                  </div>
                </div>
              </Surface>
            </section>

            <Divider />

            {/* Section: Feedback & Data Presentation */}
            <section aria-labelledby="feedback-heading" className="space-y-5">
              <div className="space-y-1">
                <p className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
                  05 / Feedback &amp; Data Presentation
                </p>
                <h2
                  id="feedback-heading"
                  className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight"
                >
                  Badges, Alerts, Metrics, Table, Skeleton &amp; Empty State
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <StatusBadge variant="neutral">Draft</StatusBadge>
                <StatusBadge variant="accent" dot>
                  Active Tenant
                </StatusBadge>
                <StatusBadge variant="success" dot>
                  Confirmed
                </StatusBadge>
                <StatusBadge variant="warning" dot>
                  Pending Review
                </StatusBadge>
                <StatusBadge variant="destructive" dot>
                  Declined
                </StatusBadge>
                <StatusBadge variant="info">Jain-Friendly</StatusBadge>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Alert variant="success" title="Menu updated">
                  Price changes are live on the Saffron &amp; Salt public menu.
                </Alert>
                <Alert variant="warning" title="Pending confirmations">
                  Three evening table requests await host confirmation.
                </Alert>
                <Alert variant="info" title="Design scope isolation">
                  Dashboard tokens do not affect restaurant editorial tokens.
                </Alert>
                <Alert variant="destructive" title="Validation failed">
                  Required contact phone number is missing or incomplete.
                </Alert>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <MetricDisplay
                  label="Pending Bookings"
                  value={4}
                  caption="Evening service · Today"
                />
                <MetricDisplay
                  label="Open Enquiries"
                  value={2}
                  caption="Private dining requests"
                />
                <MetricDisplay
                  label="Active Dishes"
                  value={28}
                  caption="Across 5 menu sections"
                />
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Dish Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Price (INR)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SPECIMEN_MENU.map((item) => (
                    <TableRow key={item.code}>
                      <TableCell className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
                        {item.code}
                      </TableCell>
                      <TableCell className="font-medium">
                        <div>{item.name}</div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {item.dietary}
                        </div>
                      </TableCell>
                      <TableCell className="text-[var(--text-secondary)]">
                        {item.category}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          variant={item.status === 'Available' ? 'success' : 'neutral'}
                          dot
                        >
                          {item.status}
                        </StatusBadge>
                      </TableCell>
                      <TableCell numeric>{formatInrFromPaise(item.pricePaise)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="grid gap-6 md:grid-cols-2">
                <Surface className="space-y-4">
                  <p className="text-xs font-medium tracking-wider text-[var(--text-muted)] uppercase">
                    Avatars &amp; Loading Skeleton Pattern
                  </p>
                  <div className="flex items-center gap-3">
                    <Avatar alt="Saffron and Salt" fallback="SS" size="sm" />
                    <Avatar alt="Aarav Mehta" fallback="AM" size="md" />
                    <Avatar alt="Kavya Nair" fallback="KN" size="lg" />
                  </div>
                  <Divider />
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-10 rounded-[var(--radius-md)]" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3.5 w-2/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                </Surface>

                <EmptyState
                  icon={<UtensilsCrossed className="size-5" />}
                  title="No seasonal dishes added yet"
                  description="Add limited-run dishes or tasting specials here when your kitchen updates the evening board."
                  action={
                    <Button variant="primary" size="sm">
                      <Plus />
                      Add Dish
                    </Button>
                  }
                />
              </div>
            </section>
          </main>
        ) : null}

        {/* View 2: BizFlow Dashboard Shell Foundation Preview */}
        {view === 'dashboard-shell' ? (
          <main className="mx-auto max-w-[85rem] px-4 py-6 sm:px-8">
            <DashboardShell
              embedded
              businessName="Saffron & Salt"
              businessLocation="Indiranagar, Bengaluru"
              activeKey={activeDashNav}
              onSelectNav={setActiveDashNav}
              headerActions={
                <>
                  <Button variant="outline" size="sm">
                    <ExternalLink />
                    <span className="hidden sm:inline">View Live Site</span>
                  </Button>
                  <Button variant="primary" size="sm">
                    <Plus />
                    <span>New Dish</span>
                  </Button>
                </>
              }
            >
              <div className="space-y-6">
                <DashboardPageHeader
                  title="Workspace Shell Foundation"
                  description="Reusable sidebar, contextual top bar, page title hierarchy, and responsive mobile drawer."
                  actions={
                    <div className="relative w-full sm:w-56">
                      <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                      />
                      <Input
                        aria-label="Filter items"
                        placeholder="Filter specimen..."
                        className="h-[var(--control-sm)] pl-8 text-xs"
                      />
                    </div>
                  }
                />

                <div className="grid gap-4 sm:grid-cols-3">
                  <MetricDisplay
                    label="Evening Reservations"
                    value="12"
                    caption="4 awaiting confirmation"
                  />
                  <MetricDisplay
                    label="New Enquiries"
                    value="3"
                    caption="Private dining & catering"
                  />
                  <MetricDisplay
                    label="Published Dishes"
                    value="28"
                    caption="2 marked sold out"
                  />
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ref</TableHead>
                      <TableHead>Guest</TableHead>
                      <TableHead>Slot</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Guests</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
                        RES-2048
                      </TableCell>
                      <TableCell className="font-medium">Aarav Mehta</TableCell>
                      <TableCell className="font-[family-name:var(--font-mono)] text-xs tabular-nums">
                        19:30 IST
                      </TableCell>
                      <TableCell>
                        <StatusBadge variant="warning" dot>
                          Pending
                        </StatusBadge>
                      </TableCell>
                      <TableCell numeric>4</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
                        RES-2047
                      </TableCell>
                      <TableCell className="font-medium">Divya Krishnan</TableCell>
                      <TableCell className="font-[family-name:var(--font-mono)] text-xs tabular-nums">
                        20:15 IST
                      </TableCell>
                      <TableCell>
                        <StatusBadge variant="success" dot>
                          Confirmed
                        </StatusBadge>
                      </TableCell>
                      <TableCell numeric>2</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </DashboardShell>
          </main>
        ) : null}

        {/* View 3: Saffron & Salt Editorial Layout Foundation Preview */}
        {view === 'restaurant-editorial' ? (
          <main>
            <RestaurantNav
              brandName="Saffron & Salt"
              locationLabel="Indiranagar"
              activeKey={activeSiteNav}
              onSelectLink={setActiveSiteNav}
              links={[
                { key: 'story', label: 'Our Story' },
                { key: 'menu', label: 'Menu' },
                { key: 'gallery', label: 'Gallery' },
                { key: 'contact', label: 'Contact' },
              ]}
              ctaLabel="Reserve a Table"
            />

            <EditorialSection spacing="md" surface="canvas">
              <EditorialContainer>
                <EditorialGrid columns="asymmetric" className="items-center">
                  <div className="space-y-6 lg:col-span-6">
                    <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--accent-primary)] uppercase">
                      Editorial Layout Foundation
                    </p>
                    <h2 className="font-[family-name:var(--font-display)] text-4xl leading-[1.05] tracking-[var(--tracking-tight)] text-[var(--text-primary)] sm:text-5xl">
                      Regional Indian kitchens,{' '}
                      <em className="italic">filtered through wood fire</em> and coastal
                      memory.
                    </h2>
                    <p className="max-w-lg text-base leading-relaxed text-[var(--text-secondary)]">
                      This preview exercises the reusable hospitality container,
                      asymmetric 12-column grid, aspect-ratio media frame, hairline menu
                      typography, and mobile drawer navigation.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <RestaurantCta tone="primary">
                        <CalendarClock />
                        Reserve a Table
                      </RestaurantCta>
                      <RestaurantCta tone="secondary">
                        Explore Menu
                        <ChevronRight />
                      </RestaurantCta>
                    </div>
                  </div>

                  <div className="lg:col-span-6">
                    <MediaFrame
                      aspect="4/3"
                      label="Curated Dining Room Photography"
                      caption="Placeholder aspect-ratio container (4:3) — photography will be integrated in Phase 03."
                    />
                  </div>
                </EditorialGrid>
              </EditorialContainer>
            </EditorialSection>

            <EditorialSection spacing="md" surface="stone">
              <EditorialContainer>
                <SectionHeading
                  eyebrow="Print-Inspired Menu Specimen"
                  title="Evening Small Plates & Kaapi"
                  description="Two-column hairline rhythm with aligned INR pricing and quiet dietary markers."
                />

                <div className="mt-8 grid gap-x-12 gap-y-6 md:grid-cols-2">
                  {SPECIMEN_MENU.map((dish) => (
                    <div
                      key={dish.code}
                      className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5"
                    >
                      <div className="space-y-1">
                        <h3 className="font-[family-name:var(--font-display)] text-2xl leading-snug text-[var(--text-primary)]">
                          {dish.name}
                        </h3>
                        <p className="text-xs tracking-wide text-[var(--text-muted)] uppercase">
                          {dish.category} · {dish.dietary}
                        </p>
                      </div>
                      <span className="shrink-0 font-[family-name:var(--font-sans)] text-base font-medium text-[var(--text-primary)] tabular-nums">
                        {formatInrFromPaise(dish.pricePaise)}
                      </span>
                    </div>
                  ))}

                  <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
                    <div className="space-y-1">
                      <h3 className="font-[family-name:var(--font-display)] text-2xl leading-snug text-[var(--text-primary)]">
                        Kundapura Ghee Roast Mushroom
                      </h3>
                      <p className="text-xs tracking-wide text-[var(--text-muted)] uppercase">
                        Small Plates · Vegetarian · Spicy
                      </p>
                    </div>
                    <span className="shrink-0 font-[family-name:var(--font-sans)] text-base font-medium text-[var(--text-primary)] tabular-nums">
                      {formatInrFromPaise(46000)}
                    </span>
                  </div>
                </div>
              </EditorialContainer>
            </EditorialSection>
          </main>
        ) : null}

        {/* Subtle non-intrusive footer marker */}
        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-4 text-center text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Eye aria-hidden="true" className="size-3.5" />
            Phase 02B Design System Preview — Unavailable in Production
          </span>
        </footer>
      </ThemeScope>
    </TooltipProvider>
  );
}
