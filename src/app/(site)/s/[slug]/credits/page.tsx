import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { StatusBadge } from '@/components/ui/badge';
import { getRestaurantGallery } from '@/modules/gallery/demo-gallery';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface TenantCreditsPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: TenantCreditsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug);

  if (!content) {
    return {
      title: 'Credits Not Found | BizFlow',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `Photography & Attribution Credits — ${content.identity.name}`,
    description: `Creative Commons licensing, creator attribution, and modification notes for images displayed on ${content.identity.name}.`,
    robots: content.identity.isDemo
      ? { index: false, follow: false, nocache: true }
      : undefined,
  };
}

export default async function TenantCreditsPage({ params }: TenantCreditsPageProps) {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug);
  const gallery = getRestaurantGallery(slug);

  if (!content || !gallery) {
    notFound();
  }

  return (
    <RestaurantShell content={content} activeNavKey="credits">
      <main className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-[var(--container-editorial)] space-y-6">
            <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[var(--accent-primary)] uppercase">
              Public Attribution &amp; Open Licensing · {content.identity.name}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(3rem,7.5vw,6rem)] leading-[0.9] font-normal text-[var(--text-primary)]">
              A journal of{' '}
              <em className="italic text-[var(--accent-primary)]">generous eyes.</em>
            </h1>
            <div className="flex flex-col justify-between gap-4 border-t border-[var(--border-hairline)] pt-5 sm:flex-row sm:items-end">
              <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                Every photograph displayed across {content.identity.name} is openly
                licensed under Creative Commons (CC0, CC BY, or CC BY-SA). Responsive
                crops retain compatible ShareAlike terms and direct creator links below.
              </p>
              <Link
                href={`/s/${slug}/gallery`}
                className="inline-flex shrink-0 items-center gap-2 border-b border-[var(--text-primary)] pb-1 text-xs font-medium tracking-[0.08em] uppercase transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>Return to Gallery</span>
              </Link>
            </div>
          </div>
        </header>

        <section className="px-4 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-[var(--container-editorial)]">
            <div className="grid gap-8 md:grid-cols-2">
              {gallery.entries.map((entry, index) => (
                <article
                  key={entry.id}
                  className="grid grid-cols-1 gap-5 border-t border-[var(--border-hairline)] pt-6 sm:grid-cols-[140px_minmax(0,1fr)]"
                >
                  <figure className="relative aspect-[3/4] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] sm:w-[140px]">
                    <Image
                      src={entry.image.src}
                      alt={entry.image.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, 140px"
                      className="object-cover"
                    />
                  </figure>

                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[var(--accent-primary)] uppercase">
                        Plate {String(index + 1).padStart(2, '0')}
                      </span>
                      <StatusBadge variant="neutral">
                        {entry.attribution.licenseName}
                      </StatusBadge>
                    </div>

                    <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[var(--text-primary)]">
                      {entry.title}
                    </h2>

                    <p className="text-xs text-[var(--text-secondary)]">
                      Creator:{' '}
                      <strong className="font-medium text-[var(--text-primary)]">
                        {entry.attribution.author}
                      </strong>
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                      {entry.attribution.modificationNote}
                    </p>

                    <div className="flex flex-wrap gap-4 pt-2 text-xs">
                      <a
                        href={entry.attribution.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)] underline underline-offset-4 hover:text-[var(--accent-primary-hover)]"
                      >
                        <span>Original photograph</span>
                        <ArrowUpRight className="size-3" aria-hidden="true" />
                      </a>
                      <a
                        href={entry.attribution.licenseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]"
                      >
                        <span>{entry.attribution.licenseName}</span>
                        <ArrowUpRight className="size-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <p className="mt-12 border-t border-[var(--border-hairline)] pt-6 font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
              Local asset directory: public/images/tenants/{content.identity.slug}/
            </p>
          </div>
        </section>
      </main>
    </RestaurantShell>
  );
}
