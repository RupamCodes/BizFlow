import Link from 'next/link';
import { getDefaultTenantSlug } from '@/core/tenant/resolve-tenant';
import { dashboardFontVariables } from '@/styles/fonts';

export default function HomePage() {
  const defaultSlug = getDefaultTenantSlug();
  const isDev = process.env.NODE_ENV !== 'production';

  return (
    <main
      data-theme="dashboard"
      className={`${dashboardFontVariables} flex min-h-dvh flex-col items-center justify-center px-6 py-16`}
    >
      <div className="w-full max-w-lg rounded-[var(--radius-lg)] border bg-[var(--bg-surface)] p-8 shadow-[var(--shadow-xs)]">
        <p className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
          Phase 02B — Design System &amp; UI Foundations
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          BizFlow Platform
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Development placeholder for the root entry route. Use the links below to inspect
          the scaffolded route scopes.
        </p>
        <nav aria-label="Scaffolded routes" className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/s/${defaultSlug}`}
            className="inline-flex h-[var(--control-md)] items-center rounded-[var(--radius-md)] bg-[var(--accent-primary)] px-4 text-sm font-medium text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-primary-hover)]"
          >
            Restaurant Site ({defaultSlug})
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex h-[var(--control-md)] items-center rounded-[var(--radius-md)] border bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            Business Dashboard
          </Link>
          <Link
            href="/login"
            className="inline-flex h-[var(--control-md)] items-center rounded-[var(--radius-md)] border bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)]"
          >
            Login
          </Link>
          {isDev ? (
            <Link
              href="/dev/design-system"
              className="inline-flex h-[var(--control-md)] items-center rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-4 text-sm font-medium text-[var(--accent-primary)] transition-colors hover:bg-[var(--bg-hover)]"
            >
              Design System Preview
            </Link>
          ) : null}
        </nav>
      </div>
    </main>
  );
}
