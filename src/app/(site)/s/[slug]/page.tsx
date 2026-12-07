import { notFound } from 'next/navigation';
import { isValidTenantSlug } from '@/core/tenant/resolve-tenant';

interface TenantSitePageProps {
  params: Promise<{ slug: string }>;
}

export default async function TenantSitePage({ params }: TenantSitePageProps) {
  const { slug } = await params;

  if (!isValidTenantSlug(slug)) {
    notFound();
  }

  return (
    <main
      data-theme="restaurant"
      className="flex min-h-dvh flex-col items-center justify-center px-6 py-16"
    >
      <div className="w-full max-w-xl rounded-[var(--radius-md)] border bg-[var(--bg-surface)] p-8">
        <p className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
          Interface 2 Placeholder — Restaurant Scope
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl tracking-tight text-[var(--text-primary)]">
          Saffron &amp; Salt
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          Tenant route placeholder for{' '}
          <code className="font-[family-name:var(--font-mono)] text-[var(--accent-primary)]">
            /s/{slug}
          </code>
          . The customer-facing hospitality website will be implemented in Phase 03.
        </p>
      </div>
    </main>
  );
}
