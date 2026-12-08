import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BizFlowBrand } from '@/components/dashboard/bizflow-brand';
import { ScrollProgressRule } from '@/components/motion/kinetic-primitives';
import { PlatformMotion } from '@/components/platform/platform-motion';
import { ProductStage } from '@/components/platform/product-stage';
import { getDefaultTenantSlug } from '@/core/tenant/resolve-tenant';
import { getDashboardOverview } from '@/modules/dashboard/queries';
import { buildTenantMenuQrDestination, generateMenuQrArtifacts } from '@/modules/menu/qr';
import { allFontVariables } from '@/styles/fonts';

const WORKSPACE_CHAPTERS = [
  {
    index: '01',
    title: 'Culinary Catalog & 86’d Control',
    summary:
      'Edit INR dish prices in exact paise, toggle live availability, filter by dietary profile (Veg, Non-Veg, Vegan, Jain, GF), and review changes synchronized across the Overview workspace.',
    metric: '28 curated items · ₹ paise precision',
    href: '/dashboard/menu',
    cta: 'Open Menu Manager',
  },
  {
    index: '02',
    title: 'Visual Category Service Lanes',
    summary:
      'Reorder menu sections, adjust digital display visibility, and enforce non-empty deletion safeguards so active dishes are never orphaned.',
    metric: '6 service sections · deletion guard',
    href: '/dashboard/menu/categories',
    cta: 'Open Category Lanes',
  },
  {
    index: '03',
    title: 'Zero-Network QR Signage Studio',
    summary:
      'Render deterministic Level-H QR codes into crisp SVG and grayscale PNG files with isolated print-only table tent framing and explicit local URL disclosures.',
    metric: 'ECC H (30%) · SVG & PNG export',
    href: '/dashboard/menu/qr',
    cta: 'Open QR Studio',
  },
  {
    index: '04',
    title: 'IST Scheduling & Validation Boundaries',
    summary:
      'Guest reservation and private dining flows validate Asia/Kolkata service hours, Monday roasting closures, and 60-minute same-day notice locally in memory.',
    metric: 'Asia/Kolkata · Zod 4 validation',
    href: '/s/saffron-and-salt/reservations',
    cta: 'Test Guest Reservation Flow',
  },
] as const;

export default function HomePage() {
  const defaultSlug = getDefaultTenantSlug();
  const overview = getDashboardOverview(defaultSlug);
  const qrDestination = buildTenantMenuQrDestination(defaultSlug, {
    configuredBaseUrl: 'http://localhost:3000',
  });
  const qrArtifacts = generateMenuQrArtifacts(
    qrDestination?.destinationUrl ?? `http://localhost:3000/s/${defaultSlug}/menu`,
    'BizFlow demonstration menu QR preview'
  );
  const isDev = process.env.NODE_ENV !== 'production';

  return (
    <div
      data-theme="dashboard"
      className={`${allFontVariables} min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]`}
    >
      <ScrollProgressRule />
      <PlatformMotion>
        {/* Top Architectural Header */}
        <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 backdrop-blur-md">
          <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
            <Link href="/" aria-label="BizFlow home">
              <BizFlowBrand subtitle="Hospitality OS" />
            </Link>

            <nav
              aria-label="Platform sections"
              className="hidden items-center gap-5 text-xs font-medium tracking-wide whitespace-nowrap text-[var(--text-secondary)] lg:flex xl:gap-7"
            >
              <a
                href="#workbench"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                <span className="mr-1.5 font-[family-name:var(--font-mono)] text-[10px] text-[var(--accent-secondary)]">
                  01
                </span>
                Workbench
              </a>
              <a
                href="#architecture"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                <span className="mr-1.5 font-[family-name:var(--font-mono)] text-[10px] text-[var(--accent-secondary)]">
                  02
                </span>
                Capabilities
              </a>
              <Link
                href={`/s/${defaultSlug}`}
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                <span className="mr-1.5 font-[family-name:var(--font-mono)] text-[10px] text-[var(--accent-secondary)]">
                  03
                </span>
                Guest Showcase
              </Link>
              <Link
                href="/login"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                <span className="mr-1.5 font-[family-name:var(--font-mono)] text-[10px] text-[var(--accent-secondary)]">
                  04
                </span>
                Access
              </Link>
            </nav>

            <div className="flex items-center gap-2.5">
              <Link
                href={`/s/${defaultSlug}`}
                className="hidden rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] sm:inline-flex"
              >
                Restaurant Site
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-md)] bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-primary-hover)] sm:px-4"
              >
                <span className="sm:hidden">Workspace</span>
                <span className="hidden sm:inline">Open Workspace</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>

        <main>
          {/* 1. Flagship Kinetic Hero + Real Telemetry Panel */}
          <section className="border-b border-[var(--border-subtle)] px-4 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20">
            <div className="mx-auto max-w-[88rem] space-y-12">
              <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
                <div className="space-y-6 lg:col-span-8">
                  <p
                    data-plat-hero-line
                    className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[var(--accent-secondary)] uppercase"
                  >
                    <span>00</span>
                    <span>·</span>
                    <span>Hospitality Operations &amp; Editorial Storefront</span>
                  </p>

                  <h1
                    data-plat-hero-line
                    className="font-[family-name:var(--font-display)] text-[clamp(2.75rem,7.2vw,6.25rem)] leading-[0.92] font-bold tracking-[-0.045em] text-[var(--text-primary)]"
                  >
                    Your business.
                    <br />
                    <span className="font-[family-name:var(--font-serif-accent)] font-normal italic text-[var(--accent-primary)]">
                      Beautifully
                    </span>{' '}
                    in control.
                  </h1>

                  <p
                    data-plat-hero-line
                    className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
                  >
                    Menu engineering, category architecture, scannable QR table signage,
                    and a bespoke restaurant journal—designed together so daily service
                    feels calm instead of cluttered.
                  </p>

                  <div
                    data-plat-hero-line
                    className="flex flex-wrap items-center gap-3 pt-1"
                  >
                    <Link
                      href="/dashboard"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] bg-[var(--text-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-canvas)] transition-colors hover:bg-[var(--accent-primary)]"
                    >
                      <span>Enter Operations Workspace</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href={`/s/${defaultSlug}`}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
                    >
                      <span>Visit Saffron &amp; Salt</span>
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                    {isDev ? (
                      <Link
                        href="/dev/design-system"
                        className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] px-3 text-xs font-medium text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--text-primary)]"
                      >
                        System Tokens
                      </Link>
                    ) : null}
                  </div>
                </div>

                {/* Live Dataset Ledger Tile */}
                <aside
                  data-plat-hero-panel
                  aria-label="Live Saffron and Salt demonstration snapshot"
                  className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)] lg:col-span-4"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                    <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                      Active Demonstration Tenant
                    </span>
                    <span className="rounded-[var(--radius-sm)] bg-[var(--accent-subtle)] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[var(--accent-primary)]">
                      LIVE PREVIEW
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-3.5">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)]">
                      <Image
                        src="/images/tenants/saffron-and-salt/hero-dining-room.jpg"
                        alt="Saffron and Salt sunlit dining room"
                        fill
                        priority
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-[family-name:var(--font-serif-accent)] text-2xl leading-none font-medium text-[var(--text-primary)]">
                        Saffron &amp; Salt
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Bengaluru · Contemporary Dining &amp; Coffee Bar
                      </p>
                    </div>
                  </div>

                  <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-4">
                    <div>
                      <dt className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)] uppercase">
                        Catalog Dishes
                      </dt>
                      <dd className="mt-0.5 font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums">
                        {overview?.metrics.totalMenuItems ?? 28}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)] uppercase">
                        Menu Sections
                      </dt>
                      <dd className="mt-0.5 font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums">
                        {overview?.menuSummary.totalCategoriesCount ?? 6}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)] uppercase">
                        Schedule Zone
                      </dt>
                      <dd className="mt-0.5 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--text-primary)]">
                        Asia/Kolkata
                      </dd>
                    </div>
                    <div>
                      <dt className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)] uppercase">
                        Currency Base
                      </dt>
                      <dd className="mt-0.5 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--text-primary)]">
                        INR (₹ Paise)
                      </dd>
                    </div>
                  </dl>
                </aside>
              </div>

              {/* Interactive Product Stage */}
              <div id="workbench" data-plat-hero-panel>
                <ProductStage
                  qrSvgPathData={qrArtifacts.svgPathData}
                  qrModuleCount={qrArtifacts.moduleCount}
                  qrDestinationUrl={
                    qrDestination?.destinationUrl ??
                    `http://localhost:3000/s/${defaultSlug}/menu`
                  }
                />
              </div>
            </div>
          </section>

          {/* 2. Scroll-Driven Capabilities Index */}
          <section
            id="architecture"
            className="border-b border-[var(--border-subtle)] px-4 py-16 sm:px-8 sm:py-24"
          >
            <div className="mx-auto grid max-w-[88rem] gap-12 lg:grid-cols-12">
              <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
                <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
                  02 · Designed As One System
                </p>
                <h2 className="mt-4 font-[family-name:var(--font-display)] text-4xl leading-[0.98] font-bold tracking-[-0.04em] sm:text-5xl">
                  Built for the kitchen pass and the front door.
                </h2>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  No invented sales analytics, no unverified customer logos. Everything
                  shown below runs directly in this repository today with explicit
                  demonstration boundaries.
                </p>

                <div className="mt-8 grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-6">
                  <div className="space-y-1">
                    <Layers
                      className="size-4 text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                    <p className="text-xs font-semibold">Tenant-Isolated</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Scoped via /s/[slug] fail-closed resolver.
                    </p>
                  </div>
                  <div className="space-y-1">
                    <ShieldCheck
                      className="size-4 text-[var(--accent-primary)]"
                      aria-hidden="true"
                    />
                    <p className="text-xs font-semibold">Honest Preview</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Zero fake persistence or fabricated metrics.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 lg:col-span-7">
                {WORKSPACE_CHAPTERS.map((chapter) => (
                  <article
                    key={chapter.index}
                    data-plat-chapter
                    className="group rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--border-strong)] sm:p-8"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
                      <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-secondary)]">
                        CHAPTER {chapter.index}
                      </span>
                      <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--text-muted)]">
                        {chapter.metric}
                      </span>
                    </div>
                    <h3 className="mt-5 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
                      {chapter.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {chapter.summary}
                    </p>
                    <Link
                      href={chapter.href}
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] underline decoration-[var(--accent-border)] underline-offset-4 transition-colors hover:text-[var(--accent-secondary)]"
                    >
                      <span>{chapter.cta}</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* 3. Contrasting Botanical Showcase — Saffron & Salt */}
          <section className="bg-[#161D19] px-4 py-16 text-[#F7F3EB] sm:px-8 sm:py-24">
            <div className="mx-auto max-w-[88rem] space-y-14">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                <div className="space-y-4 lg:col-span-7">
                  <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.14em] text-[#EC7E5A] uppercase">
                    03 · Flagship Guest Experience
                  </p>
                  <h2 className="font-[family-name:var(--font-serif-accent)] text-[clamp(3.25rem,8vw,6.75rem)] leading-[0.88] font-normal">
                    Saffron &amp; Salt
                  </h2>
                </div>
                <div className="space-y-4 lg:col-span-5">
                  <p className="text-sm leading-relaxed text-[#BFC7BD] sm:text-base">
                    Step onto the diner-facing half of BizFlow: a contemporary Indian
                    dining room and specialty filter-coffee bar brought to life with
                    editorial photography, interactive digital menu filtering, and
                    local-timezone table requests.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href={`/s/${defaultSlug}`}
                      className="inline-flex items-center gap-2 rounded-[var(--radius-md)] bg-[#F7F3EB] px-4 py-2.5 text-xs font-semibold text-[#161D19] transition-colors hover:bg-white"
                    >
                      <span>Open Dining Journal</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      href={`/s/${defaultSlug}/gallery`}
                      className="inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-white/20 px-4 py-2.5 text-xs font-medium text-[#F7F3EB] transition-colors hover:bg-white/10"
                    >
                      <span>View 10-Frame Gallery</span>
                    </Link>
                  </div>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-12 md:items-start">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-md)] border border-white/12 md:col-span-6">
                  <Image
                    data-plat-parallax
                    src="/images/tenants/saffron-and-salt/experience-courtyard.jpg"
                    alt="Warm evening lighting inside the Saffron and Salt courtyard dining room"
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-md)] border border-white/12 md:col-span-3 md:mt-10">
                  <Image
                    data-plat-parallax
                    src="/images/tenants/saffron-and-salt/story-spice-mortar.jpg"
                    alt="Morning spice mortar on black granite"
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-md)] border border-white/12 md:col-span-3">
                  <Image
                    data-plat-parallax
                    src="/images/tenants/saffron-and-salt/filter-kaapi.jpg"
                    alt="Foaming South Indian filter kaapi in stainless steel tumblers"
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 4. Memorable Closing Destination */}
          <section className="px-4 py-16 sm:px-8 sm:py-24">
            <div className="mx-auto max-w-[88rem] rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 sm:p-14">
              <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="space-y-4 lg:col-span-8">
                  <p className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[var(--accent-secondary)] uppercase">
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    <span>Explore Both Sides of BizFlow</span>
                  </p>
                  <h2 className="font-[family-name:var(--font-display)] text-4xl leading-[0.96] font-bold tracking-[-0.04em] sm:text-6xl">
                    Built for owners at the pass and guests at the table.
                  </h2>
                </div>
                <div className="flex flex-col gap-3 lg:col-span-4">
                  <Link
                    href="/dashboard"
                    className="inline-flex min-h-[48px] items-center justify-between rounded-[var(--radius-md)] bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-primary-hover)]"
                  >
                    <span>Business Command Centre</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/dashboard/menu/qr"
                    className="inline-flex min-h-[48px] items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <QrCode
                        className="size-4 text-[var(--accent-secondary)]"
                        aria-hidden="true"
                      />
                      <span>QR Signage Studio</span>
                    </span>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex min-h-[44px] items-center justify-between rounded-[var(--radius-md)] px-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <span>Workspace Access &amp; Auth Preview</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-[var(--border-subtle)] px-4 py-8 sm:px-8">
          <div className="mx-auto flex max-w-[88rem] flex-col justify-between gap-4 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <BizFlowBrand compact />
              <span>
                BizFlow Demonstration Platform · No live bookings, customer PII, or
                authentication active.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-5 font-medium text-[var(--text-secondary)]">
              <Link href="/dashboard" className="hover:text-[var(--text-primary)]">
                Dashboard
              </Link>
              <Link
                href={`/s/${defaultSlug}`}
                className="hover:text-[var(--text-primary)]"
              >
                Saffron &amp; Salt
              </Link>
              <Link href="/login" className="hover:text-[var(--text-primary)]">
                Sign In
              </Link>
            </div>
          </div>
        </footer>
      </PlatformMotion>
    </div>
  );
}
