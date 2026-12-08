'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderKanban,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { DashboardPageHeader } from '@/components/dashboard/dashboard-shell';
import { useMenuDemoState } from '@/components/dashboard/menu-demo-state-provider';
import { BrandMark } from '@/components/site/brand-mark';
import { Alert } from '@/components/ui/alert';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Surface } from '@/components/ui/surface';
import { ThemeScope } from '@/components/ui/theme-scope';
import { sanitizePlainText } from '@/core/validation/contact';
import { cn } from '@/lib/cn';
import { buildTenantMenuQrDestination, generateMenuQrArtifacts } from '@/modules/menu/qr';

type SignagePresetKey = 'table-tent' | 'counter-stand' | 'takeaway-card';
type CardMaterial = 'ivory-paper' | 'forest-edition';

const SIGNAGE_PRESET_META: Readonly<
  Record<
    SignagePresetKey,
    {
      label: string;
      headline: string;
      subcopy: string;
      badgeLabel: string;
    }
  >
> = {
  'table-tent': {
    label: 'Dining Table Tent Card',
    headline: 'Scan to explore our menu',
    subcopy:
      'Coastal small plates, fermented dosa & single-estate coffee · allergen & dietary filters included.',
    badgeLabel: 'Table Menu',
  },
  'counter-stand': {
    label: 'Reception & Host Stand Signage',
    headline: 'Preview today’s seasonal kitchen menu',
    subcopy:
      'Browse live availability, Jain & gluten-free selections, and evening specials before you’re seated.',
    badgeLabel: 'Host Desk',
  },
  'takeaway-card': {
    label: 'Takeaway & Hospitality Card',
    headline: 'Discover Saffron & Salt online',
    subcopy:
      'Bookmark our full menu, seasonal tastings, and Bengaluru courtyard hours anytime.',
    badgeLabel: 'Digital Menu',
  },
};

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export interface QrManagerWorkspaceProps {
  configuredAppUrl?: string;
}

const subscribeNoop = () => () => {};

export function QrManagerWorkspace({ configuredAppUrl }: QrManagerWorkspaceProps) {
  const reduced = useReducedMotion();
  const { businessSlug, menuSummary } = useMenuDemoState();
  const runtimeOrigin = React.useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin,
    () => undefined
  );
  const [presetKey, setPresetKey] = React.useState<SignagePresetKey>('table-tent');
  const [material, setMaterial] = React.useState<CardMaterial>('ivory-paper');
  const [tableLabelInput, setTableLabelInput] = React.useState('');
  const [copyStatus, setCopyStatus] = React.useState<'idle' | 'copied' | 'fallback'>(
    'idle'
  );
  const [downloadStatus, setDownloadStatus] = React.useState<string | null>(null);
  const manualLinkInputRef = React.useRef<HTMLInputElement | null>(null);

  const destination = React.useMemo(
    () =>
      buildTenantMenuQrDestination(businessSlug, {
        configuredBaseUrl: configuredAppUrl,
        runtimeOrigin,
      }),
    [businessSlug, configuredAppUrl, runtimeOrigin]
  );

  const artifacts = React.useMemo(() => {
    if (!destination) return null;
    return generateMenuQrArtifacts(
      destination.destinationUrl,
      `Scannable QR code linking to ${destination.businessName} digital menu at ${destination.destinationUrl}`
    );
  }, [destination]);

  if (!destination || !artifacts) {
    return (
      <Alert variant="destructive" title="Unable to resolve QR destination">
        No valid tenant workspace could be resolved for QR generation.
      </Alert>
    );
  }

  const preset = SIGNAGE_PRESET_META[presetKey];
  const safeTableBadge = sanitizePlainText(tableLabelInput).slice(0, 24);

  const handleCopyLink = async () => {
    setDownloadStatus(null);
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(destination.destinationUrl);
      setCopyStatus('copied');
      window.setTimeout(() => {
        setCopyStatus((curr) => (curr === 'copied' ? 'idle' : curr));
      }, 2500);
    } catch {
      setCopyStatus('fallback');
      window.setTimeout(() => {
        manualLinkInputRef.current?.focus();
        manualLinkInputRef.current?.select();
      }, 20);
    }
  };

  const handleDownloadPng = () => {
    const pngBlob = new Blob([Uint8Array.from(artifacts.pngBytes)], {
      type: 'image/png',
    });
    const filename = `${businessSlug}-menu-qr.png`;
    triggerBlobDownload(pngBlob, filename);
    setDownloadStatus(
      `Downloaded ${filename} (${artifacts.pngPixelSize}×${artifacts.pngPixelSize} px PNG).`
    );
  };

  const handleDownloadSvg = () => {
    const svgBlob = new Blob([artifacts.svgMarkup], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const filename = `${businessSlug}-menu-qr.svg`;
    triggerBlobDownload(svgBlob, filename);
    setDownloadStatus(`Downloaded ${filename} (crisp vector SVG).`);
  };

  const handlePrintSignage = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Screen-only Header & Limitation Notice */}
      <div className="space-y-5 print:hidden">
        <DashboardPageHeader
          as="h1"
          eyebrow="Signage Studio · Local ECC-H Vector & Print Canvas"
          title="Menu QR Code & Table Signage"
          description="Compose hospitality signage framing, inspect matrix geometry, and export deterministic SVG/PNG files targeting Saffron & Salt’s menu."
          actions={
            <>
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/menu">
                  <ArrowLeft aria-hidden="true" />
                  <span>Back to Menu Manager</span>
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/menu/categories">
                  <FolderKanban aria-hidden="true" />
                  <span>Categories</span>
                </Link>
              </Button>
              <Button asChild variant="ghost" size="sm">
                <Link
                  href={destination.relativeMenuPath}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink aria-hidden="true" />
                  <span>Open Target Menu</span>
                </Link>
              </Button>
              <Button variant="primary" size="sm" onClick={handlePrintSignage}>
                <Printer aria-hidden="true" />
                <span>Print Table Signage</span>
              </Button>
            </>
          }
        />

        {destination.isLocalDevelopmentUrl && destination.limitationNotice ? (
          <Alert
            variant="warning"
            title="Local Preview URL Encoded (Smartphone Limitation)"
          >
            {destination.limitationNotice}
          </Alert>
        ) : (
          <Alert variant="success" title="Public HTTPS Destination Active">
            This QR code points to your verified public digital menu URL (
            <code className="font-[family-name:var(--font-mono)] text-[11px]">
              {destination.destinationUrl}
            </code>
            ) and is ready for table printing.
          </Alert>
        )}
      </div>

      {/* Studio Layout: Drafting Canvas Left + Inspector Right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_370px] lg:items-start print:block">
        {/* Drafting Canvas (Print Target) */}
        <div className="studio-dot-grid rounded-[var(--radius-lg)] border border-[var(--border-subtle)] p-5 sm:p-8 print:border-0 print:bg-none print:p-0">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
              <span>Print Signage Canvas</span>
              <span>·</span>
              <span>{preset.label}</span>
            </div>

            <div
              role="group"
              aria-label="Signage card finish"
              className="inline-flex rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-0.5"
            >
              <button
                type="button"
                aria-pressed={material === 'ivory-paper'}
                onClick={() => setMaterial('ivory-paper')}
                className={cn(
                  'cursor-pointer rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors',
                  material === 'ivory-paper'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                Warm Ivory
              </button>
              <button
                type="button"
                aria-pressed={material === 'forest-edition'}
                onClick={() => setMaterial('forest-edition')}
                className={cn(
                  'cursor-pointer rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors',
                  material === 'forest-edition'
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-foreground)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                Botanical Frame
              </button>
            </div>
          </div>

          <ThemeScope theme="restaurant">
            <motion.article
              key={`${presetKey}-${material}`}
              initial={reduced ? false : { opacity: 0.9, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              data-testid="qr-print-signage"
              aria-label="Printable Saffron and Salt digital menu table signage"
              className={cn(
                'mx-auto flex w-full max-w-md flex-col items-center rounded-[var(--radius-lg)] border px-6 py-8 text-center shadow-[var(--shadow-overlay)] sm:px-10 sm:py-10 print:mx-auto print:my-6 print:max-w-[120mm] print:border print:border-zinc-900 print:bg-white print:p-8 print:text-[#171917] print:shadow-none',
                material === 'forest-edition'
                  ? 'border-[#2E4C3E] bg-[#161D19] text-[#F7F3EB]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
              )}
            >
              <div
                className={cn(
                  'flex items-center gap-2 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.16em] uppercase',
                  material === 'forest-edition'
                    ? 'text-[#EC7E5A]'
                    : 'text-[var(--accent-primary)]'
                )}
              >
                <span>{preset.badgeLabel}</span>
                {safeTableBadge ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{safeTableBadge}</span>
                  </>
                ) : null}
              </div>

              <div className="mt-4">
                <BrandMark
                  name={destination.businessName}
                  subtitle="Indiranagar"
                  inverted={material === 'forest-edition'}
                />
              </div>

              <h2 className="mt-5 font-[family-name:var(--font-display)] text-2xl leading-tight font-medium tracking-tight sm:text-3xl">
                {preset.headline}
              </h2>

              <p
                className={cn(
                  'mt-2 max-w-xs text-xs leading-relaxed',
                  material === 'forest-edition'
                    ? 'text-[#BFC7BD]'
                    : 'text-[var(--text-secondary)]'
                )}
              >
                {preset.subcopy}
              </p>

              {/* Strict High-Contrast White Quiet Zone QR Surface */}
              <div className="mt-6 rounded-[var(--radius-md)] border border-zinc-200 bg-white p-3.5 shadow-2xs print:border-zinc-900/20 print:shadow-none">
                <svg
                  data-testid="qr-code-svg"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox={`0 0 ${artifacts.moduleCount} ${artifacts.moduleCount}`}
                  shapeRendering="crispEdges"
                  role="img"
                  aria-label={`QR code linking to ${destination.destinationUrl}`}
                  className="size-48 sm:size-60 print:size-56"
                >
                  <rect
                    width={artifacts.moduleCount}
                    height={artifacts.moduleCount}
                    fill="#FFFFFF"
                  />
                  <path d={artifacts.svgPathData} fill="#09090B" />
                </svg>
              </div>

              <p
                className={cn(
                  'mt-4 font-[family-name:var(--font-mono)] text-[11px] break-all',
                  material === 'forest-edition'
                    ? 'text-[#F7F3EB]/85'
                    : 'text-[var(--text-secondary)]'
                )}
              >
                {destination.destinationUrl}
              </p>

              {destination.isLocalDevelopmentUrl ? (
                <p
                  className={cn(
                    'mt-2 max-w-xs text-[10px] leading-relaxed',
                    material === 'forest-edition'
                      ? 'text-[#BFC7BD]/80'
                      : 'text-[var(--text-muted)]'
                  )}
                >
                  Preview link (local development host) — deploy under a public HTTPS
                  domain before table printing for external guest phones.
                </p>
              ) : null}

              <div
                className={cn(
                  'mt-6 flex w-full items-center justify-between border-t pt-4 font-[family-name:var(--font-mono)] text-[10px] tracking-wider uppercase',
                  material === 'forest-edition'
                    ? 'border-white/15 text-[#BFC7BD]'
                    : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                )}
              >
                <span>100 Feet Road, Indiranagar</span>
                <span>Powered by BizFlow</span>
              </div>
            </motion.article>
          </ThemeScope>
        </div>

        {/* Right Studio Inspector Rail */}
        <aside className="space-y-5 print:hidden">
          <Surface padding="md" className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
                  01 · Export &amp; Specs
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[var(--text-primary)]">
                  QR Destination &amp; Specifications
                </h2>
              </div>
              <StatusBadge variant="success" className="shrink-0 whitespace-nowrap">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <ShieldCheck aria-hidden="true" className="size-3 shrink-0" />
                  <span>ECC H</span>
                </span>
              </StatusBadge>
            </div>

            <div className="space-y-1.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-[10px] font-medium text-[var(--text-muted)] uppercase">
                <span>Encoded Menu URL</span>
                <span>
                  {destination.isLocalDevelopmentUrl ? 'Local Dev' : 'Public HTTPS'}
                </span>
              </div>
              <p
                data-testid="qr-destination-url"
                className="font-[family-name:var(--font-mono)] text-[10.5px] leading-snug font-medium break-words [overflow-wrap:anywhere] text-[var(--text-primary)]"
              >
                {destination.destinationUrl}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="primary" size="sm" onClick={handleDownloadPng}>
                <Download aria-hidden="true" />
                <span>PNG ({artifacts.pngPixelSize}px)</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadSvg}>
                <Download aria-hidden="true" />
                <span>Vector SVG</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleCopyLink}
                className="col-span-2"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check aria-hidden="true" />
                    <span>Copied Link</span>
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" />
                    <span>Copy Menu Link</span>
                  </>
                )}
              </Button>
            </div>

            {copyStatus === 'fallback' ? (
              <div
                role="region"
                aria-label="Manual link copy fallback"
                className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3"
              >
                <p className="text-xs font-medium text-[var(--text-primary)]">
                  Clipboard permission unavailable — copy the link manually below:
                </p>
                <div className="flex items-center gap-2">
                  <Input
                    ref={manualLinkInputRef}
                    readOnly
                    value={destination.destinationUrl}
                    aria-label="Manual menu URL copy field"
                    onFocus={(e) => e.currentTarget.select()}
                    className="font-[family-name:var(--font-mono)] text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      manualLinkInputRef.current?.focus();
                      manualLinkInputRef.current?.select();
                    }}
                  >
                    Select
                  </Button>
                </div>
              </div>
            ) : null}

            {downloadStatus ? (
              <p
                role="status"
                aria-live="polite"
                className="text-xs font-medium text-[var(--status-success-fg)]"
              >
                {downloadStatus}
              </p>
            ) : null}

            <div className="grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-3 text-xs">
              <div>
                <p className="text-[var(--text-muted)]">Matrix Resolution</p>
                <p className="mt-0.5 font-[family-name:var(--font-mono)] font-semibold text-[var(--text-primary)] tabular-nums">
                  {artifacts.moduleCount} × {artifacts.moduleCount}
                </p>
              </div>
              <div>
                <p className="text-[var(--text-muted)]">Catalog Context</p>
                <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[11px] font-semibold whitespace-nowrap text-[var(--text-primary)] tabular-nums">
                  {menuSummary.availableItems} dishes ·{' '}
                  {menuSummary.visibleCategoriesCount} sections
                </p>
              </div>
            </div>
          </Surface>

          <Surface padding="md" className="space-y-4">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
                02 · Signage Options
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[var(--text-primary)]">
                Framing &amp; Table Tag
              </h2>
            </div>

            <Field id="signage-preset" label="Card Placement Preset">
              <Select
                value={presetKey}
                onValueChange={(value) => setPresetKey(value as SignagePresetKey)}
              >
                <SelectTrigger id="signage-preset" aria-label="Card placement preset">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="table-tent">Dining Table Tent Card</SelectItem>
                  <SelectItem value="counter-stand">
                    Reception &amp; Host Stand
                  </SelectItem>
                  <SelectItem value="takeaway-card">Takeaway Card</SelectItem>
                </SelectContent>
              </Select>
            </Field>

            <Field
              id="signage-table-label"
              label="Optional Table / Location Tag"
              description="e.g., Table 04 · Courtyard or Host Counter."
            >
              <Input
                id="signage-table-label"
                maxLength={24}
                value={tableLabelInput}
                onChange={(e) => setTableLabelInput(e.target.value)}
                placeholder="e.g., Table 04 · Courtyard"
              />
            </Field>
          </Surface>
        </aside>
      </div>
    </div>
  );
}
