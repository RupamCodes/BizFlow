import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { cn } from '@/lib/cn';
import { getRestaurantGallery } from '@/modules/gallery/demo-gallery';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

const PRODUCTION_URL = 'https://saffron.rupam.dev';

const SUPPLEMENTAL_ASSETS = [
  {
    id: 'sup-botanical-glass',
    title: 'Botanical Bar Spritz',
    src: '/images/tenants/saffron-and-salt/closing-botanical-glass.jpg',
    alt: 'Cut-crystal highball botanical drink catching sunlight on warm timber',
    author: 'Guste Cibulskyte',
    licenseName: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    sourceUrl: 'https://wordpress.org/photos/photo/8516a216ef/',
    modificationNote: 'Resized locally with sips for responsive delivery.',
  },
  {
    id: 'sup-table-window',
    title: 'Linen Table Beside Arched Doors',
    src: '/images/tenants/saffron-and-salt/table-arched-window.jpg',
    alt: 'Crisp linen table beside tall French panes opening toward garden foliage',
    author: 'Basile Morin',
    licenseName: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File%3AWhite_tablecloth_on_restaurant_table_at_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg',
    modificationNote: 'Resized locally with sips and Next.js Image Optimization.',
  },
  {
    id: 'sup-timber-library',
    title: 'Teak Lounge & Private Study',
    src: '/images/tenants/saffron-and-salt/detail-timber-library.jpg',
    alt: 'Warm teak bookshelves and tall French doors opening onto garden foliage',
    author: 'Basile Morin',
    licenseName: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File%3AInterior_of_the_library_at_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg',
    modificationNote: 'Resized locally with sips and Next.js Image Optimization.',
  },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });

  if (!content) {
    return {
      title: 'Credits Not Found | BizFlow',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `Photography & Attribution Credits — ${content.identity.name}`,
    description: `Creative Commons licensing and creator attribution for photographs displayed on ${content.identity.name}.`,
    robots: content.identity.isDemo
      ? { index: false, follow: false, nocache: true }
      : undefined,
    openGraph: {
      title: `Photography & Attribution Credits — ${content.identity.name} | Premium Restaurant Website Demo`,
      description: `Creative Commons licensing and creator attribution for photographs displayed on ${content.identity.name}.`,
      type: 'website',
      url: `${PRODUCTION_URL}/credits`,
      siteName: 'Saffron & Salt',
      images: [
        {
          url: content.hero.image.src,
          width: content.hero.image.width,
          height: content.hero.image.height,
          alt: content.hero.image.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Photography & Attribution Credits — ${content.identity.name} | Premium Restaurant Website Demo`,
      description: `Creative Commons licensing and creator attribution for photographs displayed on ${content.identity.name}.`,
      images: [content.hero.image.src],
    },
    alternates: {
      canonical: `${PRODUCTION_URL}/credits`,
    },
  };
}

import React from 'react';

export default async function PublicDemoCreditsPage(): Promise<React.ReactElement> {
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });
  const gallery = getRestaurantGallery('saffron-and-salt');

  if (!content || !gallery) {
    notFound();
  }

  const allAttributed = [
    ...gallery.entries.map((entry) => ({
      id: entry.id,
      title: entry.title,
      src: entry.image.src,
      alt: entry.image.alt,
      author: entry.attribution.author,
      licenseName: entry.attribution.licenseName,
      licenseUrl: entry.attribution.licenseUrl,
      sourceUrl: entry.attribution.sourceUrl,
      modificationNote: entry.attribution.modificationNote,
    })),
    ...SUPPLEMENTAL_ASSETS,
  ];

  return (
    <RestaurantShell content={content} activeNavKey="credits" publicDemo>
      <main className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {/* Clean Porcelain Archival Opening */}
        <header className="px-4 pt-10 pb-8 sm:px-8 sm:pt-14 sm:pb-10">
          <div className="mx-auto max-w-[var(--container-editorial)] space-y-5 border-b border-[#C8C1B4] pb-8">
            <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.85rem,6.5vw,5rem)] leading-[0.96] font-normal tracking-[-0.02em] text-[#141210]">
              Photography Credits
            </h1>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <p className="max-w-2xl text-base leading-relaxed text-[#433E38]">
                Every photograph displayed across {content.identity.name} is openly
                licensed under Creative Commons (CC0 1.0 or CC BY-SA 4.0) and served from
                verified local files.
              </p>
              <Link
                href="/gallery"
                className="inline-flex shrink-0 items-center gap-2 border-b border-[#641F2B] pb-1 text-sm font-medium text-[#641F2B] transition-colors hover:border-[#141210] hover:text-[#141210]"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>Return to Gallery</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Clean Two-Column Architectural Credit Ledger */}
        <section className="px-4 pb-20 sm:px-8 sm:pb-24">
          <div className="mx-auto max-w-[var(--container-editorial)]">
            <div className="grid gap-8 md:grid-cols-2">
              {allAttributed.map((item, index) => {
                const cropAdjustment = item.src.includes('dish-mylari-dosa')
                  ? 'object-[42%_60%] scale-[1.12]'
                  : item.src.includes('dish-coastal-catch')
                    ? 'object-[50%_54%] scale-[1.06]'
                    : 'object-center';

                return (
                  <article
                    key={item.id}
                    className="grid grid-cols-1 gap-5 rounded-[var(--radius-md)] border border-[#D8D2C7] bg-[#FCFBF8] p-5 sm:grid-cols-[136px_minmax(0,1fr)]"
                  >
                    <figure className="relative aspect-[3/4] w-full overflow-hidden rounded-[var(--radius-sm)] bg-[#D8D2C7] sm:w-[136px]">
                      <Image
                        src={item.src}
                        alt={item.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, 136px"
                        className={cn(
                          'photo-editorial-grade object-cover',
                          cropAdjustment
                        )}
                      />
                    </figure>

                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E0D7] pb-2">
                        <span className="text-xs font-medium text-[#641F2B] tabular-nums">
                          Plate {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="rounded-full bg-[#EFECE5] px-2.5 py-0.5 text-xs font-medium text-[#433E38]">
                          {item.licenseName}
                        </span>
                      </div>

                      <h2 className="font-[family-name:var(--font-display)] text-2xl font-normal text-[#141210]">
                        {item.title}
                      </h2>

                      <p className="text-sm text-[#433E38]">
                        Creator:{' '}
                        <strong className="font-medium text-[#141210]">
                          {item.author}
                        </strong>
                      </p>
                      <p className="text-xs leading-relaxed text-[#6B645C]">
                        {item.modificationNote}
                      </p>

                      <div className="flex flex-wrap gap-4 pt-2 text-xs">
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#641F2B] underline underline-offset-4 hover:text-[#4E1721]"
                        >
                          <span>Original photograph</span>
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </a>
                        <a
                          href={item.licenseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#433E38] underline underline-offset-4 hover:text-[#141210]"
                        >
                          <span>{item.licenseName}</span>
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </RestaurantShell>
  );
}
