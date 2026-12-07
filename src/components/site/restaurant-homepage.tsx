import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CinematicHero } from '@/components/site/cinematic-hero';
import { DishStage } from '@/components/site/dish-stage';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { formatInrFromPaise } from '@/lib/currency';
import type { GalleryEntry } from '@/modules/gallery/types';
import type { FeaturedMenuSections } from '@/modules/menu/queries';
import { DIETARY_TAG_META } from '@/modules/menu/types';
import type { RestaurantSiteContent } from '@/modules/website/types';

export interface RestaurantHomepageProps {
  content: RestaurantSiteContent;
  featuredMenu: FeaturedMenuSections;
  galleryPreview: readonly GalleryEntry[];
}

export function RestaurantHomepage({
  content,
  featuredMenu,
  galleryPreview,
}: RestaurantHomepageProps) {
  const {
    identity,
    hero,
    story,
    signatureDishesSection,
    diningExperience,
    galleryPreviewSection,
    visitAndReserve,
    visibility,
  } = content;

  return (
    <RestaurantShell content={content} activeNavKey="home">
      <CinematicHero>
        <main>
          {/* 1. Viewport-Scale Editorial Cover */}
          {visibility.hero ? (
            <section className="relative flex min-h-[84svh] flex-col justify-between overflow-hidden bg-[#161D19] px-4 py-8 text-[#F7F3EB] sm:px-8 sm:py-10">
              <Image
                data-hero-image
                src={hero.image.src}
                alt={hero.image.alt}
                fill
                priority
                sizes="100vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#0E1310]/70 via-[#0E1310]/46 to-[#0E1310]/86"
              />

              <div className="relative z-10 mx-auto flex w-full max-w-[var(--container-editorial)] items-start justify-between gap-4 border-b border-white/25 pb-4 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] uppercase sm:text-[11px]">
                <span>
                  {identity.neighborhood} · {identity.city}
                </span>
                <span className="text-right text-[#F7F3EB]/90">
                  A Contemporary Indian Dining Journal
                </span>
              </div>

              <div className="relative z-10 mx-auto my-auto w-full max-w-[var(--container-editorial)] py-10">
                <p
                  data-hero-reveal
                  className="mb-3 font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.16em] text-[#F3B093] uppercase drop-shadow-xs"
                >
                  {hero.eyebrow}
                </p>
                <h1
                  data-hero-reveal
                  className="max-w-5xl font-[family-name:var(--font-display)] text-[clamp(3.25rem,8.5vw,7.5rem)] leading-[0.92] font-normal tracking-[-0.015em] text-[#FAF7F1]"
                >
                  {hero.headline}
                  <em className="italic text-[#E3CEB1]">{hero.headlineAccent}</em>
                </h1>
              </div>

              <div className="relative z-10 mx-auto flex w-full max-w-[var(--container-editorial)] flex-col justify-between gap-6 border-t border-white/25 pt-5 md:flex-row md:items-end">
                <div className="max-w-xl space-y-2">
                  <p
                    data-hero-reveal
                    className="max-w-md text-sm leading-relaxed text-[#F7F3EB]/92"
                  >
                    {hero.subheadline}
                  </p>
                  <p className="font-[family-name:var(--font-mono)] text-[10px] leading-relaxed tracking-wider text-[#E3CEB1] uppercase">
                    {hero.hoursSummary}
                  </p>
                </div>

                <div data-hero-reveal className="flex flex-wrap items-center gap-3">
                  <Link
                    href={hero.primaryCtaHref}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[#B84222] px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-[#FAF7F1] uppercase transition-colors hover:bg-[#963419]"
                  >
                    <span>{hero.primaryCtaLabel}</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href={hero.secondaryCtaHref}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-white/35 bg-black/30 px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-[#FAF7F1] uppercase backdrop-blur-xs transition-colors hover:bg-white hover:text-[#161D19]"
                  >
                    <span>{hero.secondaryCtaLabel}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>
          ) : null}

          {/* 2. Scroll-Driven Editorial Narrative */}
          {visibility.story ? (
            <section
              id="story"
              className="bg-[var(--bg-canvas)] px-4 py-16 sm:px-8 sm:py-24"
            >
              <div className="mx-auto max-w-[var(--container-editorial)] space-y-12">
                <div
                  data-story-type
                  className="grid gap-6 border-b border-[var(--border-hairline)] pb-10 lg:grid-cols-12 lg:items-end"
                >
                  <div className="lg:col-span-9">
                    <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[var(--accent-primary)] uppercase">
                      01 · {story.eyebrow}
                    </p>
                    <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(2.5rem,5.5vw,4.75rem)] leading-[0.98] font-normal tracking-[-0.015em] text-[var(--text-primary)]">
                      {story.title}
                    </h2>
                  </div>
                  <p className="font-[family-name:var(--font-mono)] text-xs text-[var(--text-muted)] lg:col-span-3 lg:text-right">
                    PLATE 01 · MORNING PREP
                  </p>
                </div>

                <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                  <figure data-story-image className="lg:col-span-5">
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                      <Image
                        src={story.image.src}
                        alt={story.image.alt}
                        fill
                        loading="eager"
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="mt-3 text-xs text-[var(--text-muted)]">
                      {story.image.caption}
                    </figcaption>
                  </figure>

                  <div className="space-y-8 lg:col-span-6 lg:col-start-7 lg:pt-4">
                    <div className="space-y-5 text-base leading-[1.8] text-[var(--text-secondary)] sm:text-lg">
                      {story.paragraphs.map((paragraph) => (
                        <p key={paragraph.slice(0, 28)}>{paragraph}</p>
                      ))}
                    </div>

                    <dl className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                      {story.pillars.map((pillar, idx) => (
                        <div
                          key={pillar.title}
                          className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline"
                        >
                          <dt className="flex items-baseline gap-3 sm:col-span-5">
                            <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--accent-primary)]">
                              0{idx + 1}
                            </span>
                            <span className="font-[family-name:var(--font-display)] text-2xl font-medium text-[var(--text-primary)]">
                              {pillar.title}
                            </span>
                          </dt>
                          <dd className="text-sm leading-relaxed text-[var(--text-secondary)] sm:col-span-7">
                            {pillar.detail}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 3. Signature Dishes Interactive Stage + Print List */}
          {visibility.signatureDishes ? (
            <section
              id="menu"
              className="bg-[var(--bg-surface)] px-4 py-16 sm:px-8 sm:py-24"
            >
              <div className="mx-auto max-w-[var(--container-editorial)] space-y-12">
                <header
                  data-story-type
                  className="flex flex-col justify-between gap-5 border-b border-[var(--border-hairline)] pb-8 md:flex-row md:items-end"
                >
                  <div className="max-w-2xl space-y-3">
                    <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[var(--accent-primary)] uppercase">
                      02 · {signatureDishesSection.eyebrow}
                    </p>
                    <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.98] font-normal text-[var(--text-primary)]">
                      {signatureDishesSection.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                      {signatureDishesSection.description}
                    </p>
                  </div>
                  <Link
                    href={signatureDishesSection.ctaHref}
                    className="inline-flex shrink-0 items-center gap-2 border-b border-[var(--text-primary)] pb-1.5 text-xs font-medium tracking-[0.08em] text-[var(--text-primary)] uppercase transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    <span>{signatureDishesSection.ctaLabel}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </header>

                <DishStage
                  dishes={featuredMenu.photographed}
                  categoryNamesById={featuredMenu.categoryNamesById}
                />

                {/* Print-Inspired Two-Column Seasonal Listing */}
                <div className="pt-4">
                  <p className="mb-6 font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[var(--text-muted)] uppercase">
                    Additional Seasonal Plates &amp; Pours
                  </p>
                  <div className="grid gap-x-12 gap-y-6 md:grid-cols-2">
                    {featuredMenu.printList.map((dish) => {
                      const catName =
                        featuredMenu.categoryNamesById[dish.categoryId] ?? '';
                      return (
                        <article
                          key={dish.id}
                          className="space-y-1.5 border-b border-[var(--border-hairline)] pb-5"
                        >
                          <div className="flex items-baseline gap-3">
                            <h3 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[var(--text-primary)]">
                              {dish.name}
                            </h3>
                            <span
                              aria-hidden="true"
                              className="menu-leader-dots min-w-4 flex-1"
                            />
                            <span className="shrink-0 font-[family-name:var(--font-mono)] text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                              {formatInrFromPaise(dish.pricePaise)}
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                            {dish.description}
                          </p>
                          <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.1em] text-[var(--text-muted)] uppercase">
                            {catName} ·{' '}
                            {dish.dietaryTags
                              .map((tag) => DIETARY_TAG_META[tag].label)
                              .join(' · ')}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 4. Contrasting Dark Dining Spaces */}
          {visibility.diningExperience ? (
            <section
              id="experience"
              className="bg-[#161D19] px-4 py-16 text-[#F7F3EB] sm:px-8 sm:py-24"
            >
              <div className="mx-auto max-w-[var(--container-editorial)] space-y-16">
                <header data-story-type className="max-w-3xl space-y-3">
                  <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.14em] text-[#EC7E5A] uppercase">
                    03 · {diningExperience.eyebrow}
                  </p>
                  <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.75rem,6vw,5rem)] leading-[0.96] font-normal">
                    {diningExperience.title}
                  </h2>
                  <p className="max-w-xl text-sm leading-relaxed text-[#BFC7BD] sm:text-base">
                    {diningExperience.description}
                  </p>
                </header>

                <div className="space-y-16">
                  {diningExperience.spaces.map((space, index) => (
                    <article
                      key={space.title}
                      className="grid gap-8 lg:grid-cols-12 lg:items-center"
                    >
                      <figure
                        data-story-image
                        className={
                          index % 2 === 1 ? 'lg:order-2 lg:col-span-7' : 'lg:col-span-7'
                        }
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-sm)] border border-white/14">
                          <Image
                            src={space.image.src}
                            alt={space.image.alt}
                            fill
                            loading="eager"
                            sizes="(max-width: 1024px) 100vw, 58vw"
                            className="object-cover"
                          />
                        </div>
                      </figure>

                      <div
                        className={
                          index % 2 === 1
                            ? 'space-y-4 lg:order-1 lg:col-span-5 lg:pr-8'
                            : 'space-y-4 lg:col-span-5 lg:pl-8'
                        }
                      >
                        <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#8ED5AD] uppercase">
                          {space.serviceWindow}
                        </p>
                        <h3 className="font-[family-name:var(--font-display)] text-3xl leading-tight font-normal sm:text-5xl">
                          {space.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-[#BFC7BD] sm:text-base">
                          {space.description}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          {/* 5. Asymmetric Photographic Contact Sheet */}
          {visibility.galleryPreview ? (
            <section
              id="gallery"
              className="bg-[var(--bg-canvas)] px-4 py-16 sm:px-8 sm:py-24"
            >
              <div className="mx-auto max-w-[var(--container-editorial)] space-y-12">
                <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                  <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
                    <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[var(--accent-primary)] uppercase">
                      04 · {galleryPreviewSection.eyebrow}
                    </p>
                    <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,4.8vw,4rem)] leading-[0.98] font-normal">
                      {galleryPreviewSection.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {galleryPreviewSection.description}
                    </p>
                    <Link
                      href={galleryPreviewSection.ctaHref}
                      className="inline-flex items-center gap-2 border-b border-[var(--text-primary)] pb-1.5 text-xs font-medium tracking-[0.08em] uppercase transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                    >
                      <span>{galleryPreviewSection.ctaLabel}</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
                    {galleryPreview.slice(0, 3).map((entry, idx) => (
                      <Link
                        key={entry.id}
                        href={galleryPreviewSection.ctaHref}
                        className={
                          idx === 0
                            ? 'group block sm:col-span-2'
                            : idx === 2
                              ? 'group block sm:mt-10'
                              : 'group block'
                        }
                      >
                        <div
                          data-story-image
                          className={
                            idx === 0
                              ? 'relative aspect-[16/9] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)]'
                              : 'relative aspect-[3/4] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)]'
                          }
                        >
                          <Image
                            src={entry.image.src}
                            alt={entry.image.alt}
                            fill
                            loading="eager"
                            sizes="(max-width: 768px) 100vw, 45vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </div>
                        <div className="mt-2.5 flex items-baseline justify-between gap-2 border-t border-[var(--border-hairline)] pt-2">
                          <span className="font-[family-name:var(--font-display)] text-xl font-medium text-[var(--text-primary)]">
                            {entry.title}
                          </span>
                          <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--text-muted)]">
                            FIG. 0{idx + 1}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 6. Warm Sandstone Invitation & Service Hours */}
          {visibility.visitAndReserve ? (
            <section
              id="visit"
              className="bg-[#E3CEB1] px-4 py-16 text-[#171917] sm:px-8 sm:py-24"
            >
              <div className="mx-auto grid max-w-[var(--container-editorial)] gap-10 lg:grid-cols-12 lg:items-center">
                <div className="space-y-5 lg:col-span-7">
                  <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[#963419] uppercase">
                    05 · {visitAndReserve.eyebrow}
                  </p>
                  <h2 className="font-[family-name:var(--font-display)] text-[clamp(3rem,6vw,5.25rem)] leading-[0.94] font-normal">
                    {visitAndReserve.title}
                  </h2>
                  <p className="max-w-lg text-sm leading-relaxed text-[#3D3A33] sm:text-base">
                    {visitAndReserve.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      href={visitAndReserve.reservationCtaHref}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[#161D19] px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-[#F7F3EB] uppercase transition-colors hover:bg-[#B84222]"
                    >
                      <span>{visitAndReserve.reservationCtaLabel}</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      href={visitAndReserve.enquiryCtaHref}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[#171917]/35 px-5 py-2.5 text-xs font-medium tracking-[0.08em] text-[#171917] uppercase transition-colors hover:bg-[#171917] hover:text-[#F7F3EB]"
                    >
                      <span>{visitAndReserve.enquiryCtaLabel}</span>
                    </Link>
                  </div>
                  <p className="text-xs leading-relaxed text-[#4A453B]">
                    {visitAndReserve.reservationNote}
                  </p>
                </div>

                <div className="rounded-[var(--radius-sm)] border border-[#171917]/18 bg-[#F7F3EB] p-6 sm:p-8 lg:col-span-5">
                  <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#B84222] uppercase">
                    Hours &amp; Demo Location
                  </p>
                  <dl className="mt-4 divide-y divide-[#D6CEBE] border-y border-[#D6CEBE] text-sm">
                    {visitAndReserve.hours.map((row) => (
                      <div
                        key={row.days}
                        className="flex flex-col gap-0.5 py-3 sm:flex-row sm:justify-between"
                      >
                        <dt className="font-medium text-[#171917]">{row.days}</dt>
                        <dd className="font-[family-name:var(--font-mono)] text-xs text-[#4A4E49] tabular-nums">
                          {row.hours}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <address className="mt-4 space-y-1 text-xs leading-relaxed text-[#4A4E49] not-italic">
                    <p className="font-medium text-[#171917]">
                      {identity.name} · {identity.neighborhood}
                    </p>
                    <p>{visitAndReserve.contact.addressLine1}</p>
                    <p>{visitAndReserve.contact.addressLine2}</p>
                  </address>
                </div>
              </div>
            </section>
          ) : null}
        </main>
      </CinematicHero>
    </RestaurantShell>
  );
}
