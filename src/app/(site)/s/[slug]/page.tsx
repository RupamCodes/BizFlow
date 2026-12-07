import { notFound } from 'next/navigation';
import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';

interface TenantSitePageProps {
  params: Promise<{ slug: string }>;
}

export default async function TenantSitePage({ params }: TenantSitePageProps) {
  const { slug } = await params;
  const tenant = resolveTenantBySlug(slug);

  if (!tenant) {
    notFound();
  }

  return (
    <main
      data-theme={tenant.theme}
      className="flex min-h-dvh flex-col items-center justify-center px-6 py-16"
    >
      <div className="w-full max-w-xl rounded-[var(--radius-md)] border bg-[var(--bg-surface)] p-8">
        <p className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
          Interface 2 Placeholder — Restaurant Scope
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl tracking-tight text-[var(--text-primary)]">
          {tenant.name}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">{tenant.tagline}</p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          Tenant route placeholder for{' '}
          <code className="font-[family-name:var(--font-mono)] text-[var(--accent-primary)]">
            /s/{tenant.slug}
          </code>{' '}
          ({tenant.neighborhood}, {tenant.city}). The customer-facing hospitality website
          will be implemented in Phase 03.
        </p>
      </div>
    </main>
  );
}
