import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { cn } from '@/lib/cn';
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
      <main className="luxury-paper-grain bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {/* Black Cherry Editorial Archival Masthead */}
        <header className="border-b border-[#C3A272]/25 bg-[#190F12] px-4 py-14 text-[#F3E9D8] sm:px-8 sm:py-20">
          <div className="mx-auto max-w-[var(--container-editorial)] space-y-6">
            <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.18em] text-[#C3A272] uppercase">
              Public Attribution &amp; Open Licensing · {content.identity.name}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(3rem,7.5vw,6rem)] leading-[0.92] font-normal">
              A journal of <em className="italic text-[#C3A272]">generous eyes.</em>
            </h1>
            <div className="flex flex-col justify-between gap-4 border-t border-[#C3A272]/25 pt-5 sm:flex-row sm:items-end">
              <p className="max-w-2xl text-sm leading-relaxed text-[#D5C4B1]">
                Every photograph displayed across {content.identity.name} is openly
                licensed under Creative Commons (CC0, CC BY, or CC BY-SA). Responsive
                crops retain compatible ShareAlike terms and direct creator links below.
              </p>
              <Link
                href={`/s/${slug}/gallery`}
                className="inline-flex shrink-0 items-center gap-2 border-b border-[#C3A272] pb-1 font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.12em] text-[#F3E9D8] uppercase transition-colors hover:text-[#C3A272]"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>Return to Gallery</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Champagne Ivory Attribution Ledger */}
        <section className="px-4 py-12 sm:px-8 sm:py-16">
          <div className="mx-auto max-w-[var(--container-editorial)]">
            <div className="grid gap-8 md:grid-cols-2">
              {gallery.entries.map((entry, index) => {
                const cropAdjustment = entry.image.src.includes('dish-mylari-dosa')
                  ? 'object-[42%_62%] scale-[1.12]'
                  : 'object-center';

                return (
                  <article
                    key={entry.id}
                    className="grid grid-cols-1 gap-5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 sm:grid-cols-[140px_minmax(0,1fr)]"
                  >
                    <figure className="relative aspect-[3/4] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[#190F12] sm:w-[140px]">
                      <Image
                        src={entry.image.src}
                        alt={entry.image.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, 140px"
                        className={cn(
                          'photo-editorial-grade object-cover',
                          cropAdjustment
                        )}
                      />
                    </figure>

                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
                        <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#A34537] uppercase">
                          Plate {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="rounded-[var(--radius-sm)] border border-[#C3A272]/65 bg-[#F3E9D8] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-medium text-[#7D5B2B]">
                          {entry.attribution.licenseName}
                        </span>
                      </div>

                      <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[#190F12]">
                        {entry.title}
                      </h2>

                      <p className="text-xs text-[var(--text-secondary)]">
                        Creator:{' '}
                        <strong className="font-medium text-[#190F12]">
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
                          className="inline-flex items-center gap-1 font-medium text-[#A34537] underline underline-offset-4 hover:text-[#873529]"
                        >
                          <span>Original photograph</span>
                          <ArrowUpRight className="size-3" aria-hidden="true" />
                        </a>
                        <a
                          href={entry.attribution.licenseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[var(--text-secondary)] underline underline-offset-4 hover:text-[#190F12]"
                        >
                          <span>{entry.attribution.licenseName}</span>
                          <ArrowUpRight className="size-3" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <p className="mt-12 border-t border-[var(--border-strong)] pt-6 font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)]">
              Local curated asset directory: public/images/tenants/{content.identity.slug}
              /
            </p>
          </div>
        </section>
      </main>
    </RestaurantShell>
  );
}
