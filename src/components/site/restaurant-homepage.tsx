import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CinematicHero } from '@/components/site/cinematic-hero';
import { DishStage } from '@/components/site/dish-stage';
import { MagneticCta } from '@/components/site/magnetic-button';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { cn } from '@/lib/cn';
import type { GalleryEntry } from '@/modules/gallery/types';
import type { FeaturedMenuSections } from '@/modules/menu/queries';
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

  const { categoryNamesById } = featuredMenu;

  const spaces = diningExperience.spaces;
  const journalFrames = galleryPreview.slice(0, 3);

  return (
    <RestaurantShell content={content} activeNavKey="home" overlayHero>
      <CinematicHero>
        <main>
          {/* 1. FULL-BLEED ARCHITECTURAL HERO */}
          {visibility.hero ? (
            <section
              aria-label="Saffron and Salt introduction"
              className="relative min-h-[100dvh] w-full overflow-hidden bg-[#141210] text-[#F8F6F0]"
            >
              <div data-hero-mask className="absolute inset-0">
                <Image
                  data-hero-image
                  src={hero.image.src}
                  alt={hero.image.alt}
                  fill
                  priority
                  loading="eager"
                  sizes="100vw"
                  className="photo-editorial-grade object-cover object-[50%_46%] sm:object-center"
                />
                {/* Restrained top & lower vignette for effortless legibility — keeps middle pavilion luminous */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(20,18,16,0.72)_0%,rgba(20,18,16,0.12)_28%,rgba(20,18,16,0.20)_58%,rgba(20,18,16,0.88)_100%)]"
                />
              </div>

              <div className="relative z-10 mx-auto flex min-h-[100dvh] max-w-[var(--container-editorial)] flex-col justify-end px-4 pt-28 pb-12 sm:px-8 sm:pb-16">
                <div className="grid items-end gap-8 md:grid-cols-12">
                  <div className="space-y-5 md:col-span-8">
                    <h1 className="font-[family-name:var(--font-display)] text-[clamp(3.15rem,7.8vw,6.85rem)] leading-[0.95] font-normal tracking-[-0.025em] text-[#F8F6F0]">
                      <span className="block overflow-hidden">
                        <span data-hero-line className="block">
                          A table worth
                        </span>
                      </span>
                      <span className="block overflow-hidden">
                        <span data-hero-line className="block">
                          slowing down for.
                        </span>
                      </span>
                    </h1>

                    <p
                      data-hero-action
                      className="max-w-lg text-base leading-relaxed text-[#F8F6F0]/90 sm:text-lg"
                    >
                      Contemporary coastal Indian cooking and single-estate Karnataka
                      coffee poured calmly from morning into night.
                    </p>
                  </div>

                  <div
                    data-hero-action
                    className="flex flex-wrap items-center gap-4 md:col-span-4 md:justify-end"
                  >
                    <MagneticCta>
                      <Link
                        href={hero.primaryCtaHref}
                        className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-[var(--radius-sm)] bg-[#641F2B] px-6 text-sm font-medium text-[#F8F6F0] transition-colors hover:bg-[#D99532] hover:text-[#141210]"
                      >
                        <span>{hero.primaryCtaLabel}</span>
                        <ArrowRight
                          className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </MagneticCta>
                    <Link
                      href={hero.secondaryCtaHref}
                      className="inline-flex min-h-[48px] items-center gap-2 border-b border-[#F8F6F0]/60 px-1 text-sm font-medium text-[#F8F6F0] transition-colors hover:border-[#D99532] hover:text-[#D99532]"
                    >
                      <span>{hero.secondaryCtaLabel}</span>
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                {/* Restrained Vertical Scroll Cue */}
                <div className="mt-8 hidden items-center gap-3 text-xs text-[#F8F6F0]/70 sm:flex">
                  <span
                    aria-hidden="true"
                    className="inline-block h-6 w-px bg-gradient-to-b from-[#D99532] to-transparent"
                  />
                  <span>Scroll to explore</span>
                </div>
              </div>
            </section>
          ) : null}

          {/* 2. RESTAURANT PHILOSOPHY — ASYMMETRIC PORCELAIN COMPOSITION */}
          {visibility.story ? (
            <section
              id="story"
              className="bg-[#F8F6F0] px-4 py-20 text-[#141210] sm:px-8 sm:py-28"
            >
              <div className="mx-auto grid max-w-[var(--container-editorial)] gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
                <div data-story-type className="space-y-8 lg:col-span-5">
                  <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,4.6vw,4.15rem)] leading-[1.03] font-normal tracking-[-0.02em] text-[#141210]">
                    {story.title}
                  </h2>

                  <div className="space-y-4 text-base leading-relaxed text-[#433E38]">
                    {story.paragraphs.map((paragraph) => (
                      <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                    ))}
                  </div>

                  <dl className="grid gap-6 border-t border-[#C8C1B4] pt-7 sm:grid-cols-3 lg:grid-cols-1">
                    {story.pillars.map((pillar) => (
                      <div key={pillar.title} className="space-y-1">
                        <dt className="text-base font-medium text-[#141210]">
                          {pillar.title}
                        </dt>
                        <dd className="text-sm leading-relaxed text-[#6B645C]">
                          {pillar.detail}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="lg:col-span-7">
                  <figure
                    data-story-image
                    className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-sm)] bg-[#D8D2C7]"
                  >
                    <Image
                      src={story.image.src}
                      alt={story.image.alt}
                      fill
                      loading="eager"
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="photo-editorial-grade object-cover object-center"
                    />
                  </figure>
                  {story.image.caption ? (
                    <p className="mt-3 text-sm text-[#6B645C]">{story.image.caption}</p>
                  ) : null}
                </div>
              </div>
            </section>
          ) : null}

          {/* 3. SIGNATURE CUISINE — ARCHITECTURAL STONE + DISH STAGE */}
          {visibility.signatureDishes ? (
            <section
              id="signature-dishes"
              className="border-t border-[#C8C1B4]/60 bg-[#EFECE5] px-4 py-20 text-[#141210] sm:px-8 sm:py-28"
            >
              <div className="mx-auto max-w-[var(--container-editorial)] space-y-12">
                <div
                  data-story-type
                  className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
                >
                  <div className="max-w-2xl space-y-3">
                    <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.4rem,4.5vw,4rem)] leading-[1.03] font-normal tracking-[-0.02em] text-[#141210]">
                      {signatureDishesSection.title}
                    </h2>
                    <p className="text-base leading-relaxed text-[#433E38]">
                      Three seasonal benchmarks from our kitchen and espresso bar. Full
                      notes, dietary labels, and allergens live inside our digital menu.
                    </p>
                  </div>

                  <Link
                    href={signatureDishesSection.ctaHref}
                    className="group inline-flex w-fit items-center gap-2 border-b border-[#641F2B] pb-1 text-sm font-medium text-[#641F2B] transition-colors hover:border-[#141210] hover:text-[#141210]"
                  >
                    <span>{signatureDishesSection.ctaLabel}</span>
                    <ArrowUpRight
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>

                <DishStage
                  dishes={featuredMenu.photographed}
                  categoryNamesById={categoryNamesById}
                />
              </div>
            </section>
          ) : null}

          {/* 4. DINING ATMOSPHERE — SCROLL-EXPANDING CINEMATIC SEQUENCE (INK) */}
          {visibility.diningExperience && spaces[0] && spaces[1] ? (
            <section
              id="experience"
              className="overflow-hidden bg-[#141210] px-4 py-20 text-[#F8F6F0] sm:px-8 sm:py-28"
            >
              <div className="mx-auto max-w-[var(--container-editorial)] space-y-14">
                <div data-story-type className="grid gap-6 md:grid-cols-12 md:items-end">
                  <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.0] font-normal tracking-[-0.02em] md:col-span-7">
                    {diningExperience.title}
                  </h2>
                  <p className="text-base leading-relaxed text-[#CBC4B8] md:col-span-5">
                    {diningExperience.description}
                  </p>
                </div>

                {/* Primary Progressive Full-Width Stage + Floating Secondary Moment */}
                <div className="relative pb-6 lg:pb-16">
                  <div
                    data-atmosphere-expand
                    className="relative aspect-[16/9] w-full overflow-hidden rounded-[var(--radius-sm)] bg-[#1E1A18]"
                  >
                    <Image
                      src={spaces[0].image.src}
                      alt={spaces[0].image.alt}
                      fill
                      loading="eager"
                      sizes="100vw"
                      className="photo-editorial-grade object-cover object-center"
                    />
                  </div>

                  <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-center">
                    <div className="space-y-2.5 lg:col-span-6">
                      <h3 className="font-[family-name:var(--font-display)] text-3xl font-normal text-[#F8F6F0]">
                        {spaces[0].title}
                      </h3>
                      <p className="max-w-lg text-base leading-relaxed text-[#CBC4B8]">
                        {spaces[0].description}
                      </p>
                    </div>

                    <div
                      data-atmosphere-float
                      className="lg:col-span-5 lg:col-start-8 lg:-mt-28"
                    >
                      <figure className="space-y-3">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-sm)] bg-[#1E1A18] shadow-[var(--shadow-overlay)]">
                          <Image
                            src={spaces[1].image.src}
                            alt={spaces[1].image.alt}
                            fill
                            loading="eager"
                            sizes="(max-width: 1024px) 100vw, 40vw"
                            className="photo-editorial-grade object-cover object-center"
                          />
                        </div>
                        <figcaption className="text-sm text-[#CBC4B8]">
                          <strong className="font-medium text-[#F8F6F0]">
                            {spaces[1].title}
                          </strong>{' '}
                          — {spaces[1].description}
                        </figcaption>
                      </figure>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ) : null}

          {/* 5. PHOTOGRAPHY JOURNAL — RESTRAINED 3-PLATE ASYMMETRY */}
          {visibility.galleryPreview && journalFrames.length >= 3 ? (
            <section className="bg-[#F8F6F0] px-4 py-20 text-[#141210] sm:px-8 sm:py-28">
              <div className="mx-auto max-w-[var(--container-editorial)] space-y-12">
                <div
                  data-story-type
                  className="flex flex-col justify-between gap-6 border-b border-[#C8C1B4] pb-6 md:flex-row md:items-end"
                >
                  <div className="max-w-xl space-y-2">
                    <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.4rem,4.5vw,3.9rem)] leading-[1.03] font-normal tracking-[-0.02em]">
                      {galleryPreviewSection.title}
                    </h2>
                    <p className="text-base text-[#6B645C]">
                      {galleryPreviewSection.description}
                    </p>
                  </div>

                  <Link
                    href={galleryPreviewSection.ctaHref}
                    className="group inline-flex w-fit items-center gap-2 border-b border-[#141210] pb-1 text-sm font-medium text-[#141210] transition-colors hover:border-[#641F2B] hover:text-[#641F2B]"
                  >
                    <span>{galleryPreviewSection.ctaLabel}</span>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
                  {journalFrames.map((entry, idx) => {
                    const colClasses =
                      idx === 0
                        ? 'md:col-span-5'
                        : idx === 1
                          ? 'md:col-span-3 md:mt-14'
                          : 'md:col-span-4 md:mt-4';
                    const ratioClass = idx === 1 ? 'aspect-[3/4]' : 'aspect-[4/3]';

                    return (
                      <figure
                        key={entry.id}
                        data-story-parallax
                        className={cn('group space-y-3', colClasses)}
                      >
                        <div
                          className={cn(
                            'relative overflow-hidden rounded-[var(--radius-sm)] bg-[#D8D2C7]',
                            ratioClass
                          )}
                        >
                          <Image
                            src={entry.image.src}
                            alt={entry.image.alt}
                            fill
                            loading="eager"
                            sizes="(max-width: 768px) 100vw, 35vw"
                            className="photo-editorial-grade object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.04]"
                          />
                        </div>
                        <figcaption className="space-y-1">
                          <p className="font-[family-name:var(--font-display)] text-xl font-normal text-[#141210]">
                            {entry.title}
                          </p>
                          <p className="text-sm leading-relaxed text-[#6B645C]">
                            {entry.caption}
                          </p>
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : null}

          {/* 6. RESERVATION INVITATION — ARCHITECTURAL STONE & LINEN FINALE */}
          {visibility.visitAndReserve ? (
            <section
              id="visit"
              className="border-t border-[#C8C1B4] bg-[#EFECE5] px-4 py-20 text-[#141210] sm:px-8 sm:py-28"
            >
              <div className="mx-auto grid max-w-[var(--container-editorial)] gap-12 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-6">
                  <figure
                    data-story-image
                    className="relative aspect-square overflow-hidden rounded-[var(--radius-sm)] bg-[#D8D2C7]"
                  >
                    <Image
                      src="/images/tenants/saffron-and-salt/table-arched-window.jpg"
                      alt="Quiet linen-draped table beside tall French glass windows overlooking tropical greenery"
                      fill
                      loading="eager"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="photo-editorial-grade object-cover object-center"
                    />
                  </figure>
                </div>

                <div data-story-type className="space-y-7 lg:col-span-6 lg:pl-6">
                  <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.75rem,5.5vw,4.75rem)] leading-[0.98] font-normal tracking-[-0.02em] text-[#141210]">
                    Join us at the table.
                  </h2>

                  <p className="max-w-lg text-base leading-relaxed text-[#433E38]">
                    {visitAndReserve.description}{' '}
                    <span className="text-[#6B645C]">
                      {identity.neighborhood}, {identity.city}.
                    </span>
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <MagneticCta>
                      <Link
                        href={visitAndReserve.reservationCtaHref}
                        className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-[var(--radius-sm)] bg-[#641F2B] px-6 text-sm font-medium text-[#F8F6F0] transition-colors hover:bg-[#4E1721]"
                      >
                        <span>{visitAndReserve.reservationCtaLabel}</span>
                        <ArrowRight
                          className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </MagneticCta>

                    <Link
                      href={visitAndReserve.enquiryCtaHref}
                      className="inline-flex min-h-[48px] items-center gap-2 border-b border-[#141210]/50 px-1 text-sm font-medium text-[#141210] transition-colors hover:border-[#641F2B] hover:text-[#641F2B]"
                    >
                      <span>{visitAndReserve.enquiryCtaLabel}</span>
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>

                  <p className="border-t border-[#C8C1B4] pt-5 text-sm leading-relaxed text-[#6B645C]">
                    {visitAndReserve.reservationNote}
                  </p>
                </div>
              </div>
            </section>
          ) : null}

          {/* 7. COMMERCIAL CONVERSION — SOPHISTICATED CALL TO ACTION */}
          <section
            id="commercial"
            className="border-t border-[#C8C1B4] bg-[#141210] px-4 py-20 text-[#F8F6F0] sm:px-8 sm:py-28"
          >
            <div className="mx-auto max-w-[var(--container-editorial)] space-y-10">
              <div className="border-t border-[#F8F6F0]/12 pt-10 text-center">
                <p className="text-sm font-medium text-[#D99532] tracking-[0.1em] uppercase">
                  Saffron & Salt is a fictional restaurant website concept, designed and
                  developed by Rupam Dolui.
                </p>
              </div>

              <div className="max-w-3xl mx-auto text-center space-y-6">
                <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,5vw,4rem)] leading-[1.0] font-normal tracking-[-0.02em] text-[#F8F6F0]">
                  Imagine your restaurant here.
                </h2>
                <p className="text-base leading-relaxed text-[#CBC4B8]">
                  Your brand. Your food. Your story. A professionally designed digital
                  experience tailored to your restaurant.
                </p>

                <div className="grid gap-4 sm:grid-cols-2 sm:max-w-2xl sm:mx-auto text-left">
                  <div className="space-y-2 p-4 border border-[#F8F6F0]/12 rounded-[var(--radius-md)] bg-[#1E1A18]">
                    <p className="font-medium text-[#F8F6F0]">
                      Custom restaurant websites
                    </p>
                    <p className="text-sm text-[#CBC4B8]">
                      Mobile-first responsive design
                    </p>
                  </div>
                  <div className="space-y-2 p-4 border border-[#F8F6F0]/12 rounded-[var(--radius-md)] bg-[#1E1A18]">
                    <p className="font-medium text-[#F8F6F0]">
                      Interactive digital menus
                    </p>
                    <p className="text-sm text-[#CBC4B8]">QR-code menu access</p>
                  </div>
                  <div className="space-y-2 p-4 border border-[#F8F6F0]/12 rounded-[var(--radius-md)] bg-[#1E1A18]">
                    <p className="font-medium text-[#F8F6F0]">Professional galleries</p>
                    <p className="text-sm text-[#CBC4B8]">
                      Customized customer enquiry integrations
                    </p>
                  </div>
                  <div className="space-y-2 p-4 border border-[#F8F6F0]/12 rounded-[var(--radius-md)] bg-[#1E1A18]">
                    <p className="font-medium text-[#F8F6F0]">Reservation integrations</p>
                    <p className="text-sm text-[#CBC4B8]">
                      Website hosting and maintenance
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-4 pt-4 sm:flex-row sm:justify-center">
                  <a
                    href="https://www.rupam.dev/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[var(--radius-sm)] bg-[#D99532] px-8 text-sm font-medium text-[#141210] transition-colors hover:bg-[#F0A53A]"
                  >
                    <span>Get a Website for Your Restaurant</span>
                    <ArrowRight
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                  <a
                    href="https://www.rupam.dev/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 border-b border-[#F8F6F0]/60 px-1 text-sm font-medium text-[#F8F6F0] transition-colors hover:border-[#D99532] hover:text-[#D99532]"
                  >
                    <span>View Developer Portfolio</span>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </section>
        </main>
      </CinematicHero>
    </RestaurantShell>
  );
}
