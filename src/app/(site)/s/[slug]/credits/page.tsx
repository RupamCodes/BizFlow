import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  EditorialContainer,
  EditorialSection,
} from '@/components/site/editorial-container';
import { RestaurantCta } from '@/components/site/restaurant-cta';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { StatusBadge } from '@/components/ui/badge';
import { Divider } from '@/components/ui/divider';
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
      <main className="restaurant-credits">
        <EditorialSection
          spacing="sm"
          surface="stone"
          className="restaurant-credits-masthead border-b border-[var(--border-hairline)] pt-10 pb-10 sm:pt-14 sm:pb-12"
        >
          <EditorialContainer>
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--accent-primary)] uppercase">
                Public Attribution &amp; Open Licensing
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-4xl leading-[1.06] tracking-[var(--tracking-tight)] text-[var(--text-primary)] sm:text-5xl">
                Photography Credits
              </h1>
              <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                All photographs featured on the {content.identity.name} demonstration
                website are openly licensed under Creative Commons (CC0, CC BY, or CC
                BY-SA). Responsive cropping and resizing are applied by Next.js Image
                Optimization. Where ShareAlike (CC BY-SA) terms apply, adapted crops
                retain compatible ShareAlike attribution below.
              </p>
              <div className="pt-2">
                <RestaurantCta asChild tone="secondary" size="md">
                  <Link href={`/s/${content.identity.slug}/gallery`}>
                    <ArrowLeft aria-hidden="true" />
                    <span>Return to Gallery</span>
                  </Link>
                </RestaurantCta>
              </div>
            </div>
          </EditorialContainer>
        </EditorialSection>

        <EditorialSection spacing="md" surface="canvas">
          <EditorialContainer>
            <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {gallery.entries.map((entry) => (
                <article
                  key={entry.id}
                  className="grid gap-6 py-6 sm:grid-cols-12 sm:items-center"
                >
                  <div className="sm:col-span-3 md:col-span-2">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                      <Image
                        src={entry.image.src}
                        alt={entry.image.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, 180px"
                        className="object-cover"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:col-span-9 md:col-span-10">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-[family-name:var(--font-display)] text-2xl text-[var(--text-primary)]">
                        {entry.title}
                      </h2>
                      <StatusBadge variant="neutral">
                        {entry.attribution.licenseName}
                      </StatusBadge>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Creator:{' '}
                      <span className="font-medium text-[var(--text-primary)]">
                        {entry.attribution.author}
                      </span>{' '}
                      · {entry.attribution.modificationNote}
                    </p>
                    <div className="flex flex-wrap gap-4 pt-1 text-xs">
                      <a
                        href={entry.attribution.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--accent-primary)] underline underline-offset-4 hover:text-[var(--accent-primary-hover)]"
                      >
                        Original Source File
                      </a>
                      <a
                        href={entry.attribution.licenseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]"
                      >
                        License Terms ({entry.attribution.licenseName})
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <Divider className="my-8" />
            <p className="text-xs text-[var(--text-muted)]">
              Local asset directory:{' '}
              <code className="font-[family-name:var(--font-mono)]">
                public/images/tenants/{content.identity.slug}/
              </code>
            </p>
          </EditorialContainer>
        </EditorialSection>
      </main>
    </RestaurantShell>
  );
}
