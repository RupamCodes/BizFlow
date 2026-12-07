import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { formatInrFromPaise } from '@/lib/currency';
import {
  EditorialContainer,
  EditorialSection,
} from '@/components/site/editorial-container';
import { EditorialGrid, SectionHeading } from '@/components/site/editorial-grid';
import { MediaFrame } from '@/components/site/media-frame';
import { RestaurantCta } from '@/components/site/restaurant-cta';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { CinematicHero } from '@/components/site/cinematic-hero';
import { Divider } from '@/components/ui/divider';
import { Surface } from '@/components/ui/surface';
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
        <main className="restaurant-homepage">
          {/* 1. Editorial Hero */}
          {visibility.hero ? (
            <EditorialSection
              spacing="sm"
              surface="canvas"
              className="editorial-hero overflow-hidden pt-8 sm:pt-14 sm:pb-18"
            >
              <EditorialContainer>
                <EditorialGrid columns="asymmetric" className="items-center gap-y-8">
                  <div className="space-y-6 lg:col-span-5">
                    <p
                      data-hero-reveal
                      className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--accent-primary)] uppercase"
                    >
                      {hero.eyebrow}
                    </p>
                    <h1
                      data-hero-reveal
                      className="font-[family-name:var(--font-display)] text-[2.75rem] leading-[0.95] tracking-[var(--tracking-tighter)] text-[var(--text-primary)] sm:text-5xl lg:text-[4.5rem]"
                    >
                      {hero.headline}
                      <em className="italic">{hero.headlineAccent}</em>
                    </h1>
                    <p
                      data-hero-reveal
                      className="max-w-md text-base leading-relaxed text-[var(--text-secondary)]"
                    >
                      {hero.subheadline}
                    </p>
                    <div
                      data-hero-reveal
                      className="flex flex-wrap items-center gap-3 pt-1"
                    >
                      <RestaurantCta asChild tone="primary">
                        <Link href={hero.primaryCtaHref}>{hero.primaryCtaLabel}</Link>
                      </RestaurantCta>
                      <RestaurantCta asChild tone="secondary">
                        <Link href={hero.secondaryCtaHref}>
                          <span>{hero.secondaryCtaLabel}</span>
                          <ArrowRight aria-hidden="true" />
                        </Link>
                      </RestaurantCta>
                    </div>
                    <p
                      data-hero-reveal
                      className="border-t border-[var(--border-hairline)] pt-4 text-xs tracking-wide text-[var(--text-muted)] tabular-nums"
                    >
                      {hero.hoursSummary}
                    </p>
                  </div>

                  <div className="lg:col-span-7">
                    <MediaFrame
                      aspect="3/2"
                      caption={hero.image.caption}
                      className="editorial-hero-media"
                    >
                      <Image
                        data-hero-image
                        src={hero.image.src}
                        alt={hero.image.alt}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover object-center"
                      />
                    </MediaFrame>
                  </div>
                </EditorialGrid>
              </EditorialContainer>
            </EditorialSection>
          ) : null}

          {/* 2. Restaurant Story */}
          {visibility.story ? (
            <EditorialSection
              id="story"
              spacing="md"
              surface="stone"
              className="restaurant-story"
              data-story-reveal
            >
              <EditorialContainer>
                <EditorialGrid columns="asymmetric" className="items-center gap-y-10">
                  <div className="order-2 lg:order-1 lg:col-span-5">
                    <MediaFrame aspect="4/5" caption={story.image.caption}>
                      <Image
                        src={story.image.src}
                        alt={story.image.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover object-center"
                      />
                    </MediaFrame>
                  </div>

                  <div className="order-1 space-y-6 lg:order-2 lg:col-span-6 lg:col-start-7">
                    <SectionHeading
                      eyebrow={story.eyebrow}
                      title={story.title}
                      withRule={false}
                    />
                    <div className="space-y-4 text-base leading-relaxed text-[var(--text-secondary)]">
                      {story.paragraphs.map((paragraph) => (
                        <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                      ))}
                    </div>
                    <Divider />
                    <dl className="grid gap-5 sm:grid-cols-3">
                      {story.pillars.map((pillar) => (
                        <div key={pillar.title} className="space-y-1">
                          <dt className="text-sm font-medium text-[var(--text-primary)]">
                            {pillar.title}
                          </dt>
                          <dd className="text-xs leading-relaxed text-[var(--text-secondary)]">
                            {pillar.detail}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </EditorialGrid>
              </EditorialContainer>
            </EditorialSection>
          ) : null}

          {/* 3. Signature Dishes & Specialty Beverages (pulled from canonical menu dataset) */}
          {visibility.signatureDishes ? (
            <EditorialSection
              id="menu"
              spacing="md"
              surface="canvas"
              className="restaurant-signatures"
              data-story-reveal
            >
              <EditorialContainer>
                <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 md:flex-row md:items-end md:justify-between">
                  <SectionHeading
                    eyebrow={signatureDishesSection.eyebrow}
                    title={signatureDishesSection.title}
                    description={signatureDishesSection.description}
                    withRule={false}
                  />
                  <RestaurantCta
                    asChild
                    tone="secondary"
                    className="shrink-0 self-start md:self-end"
                  >
                    <Link href={signatureDishesSection.ctaHref}>
                      <span>{signatureDishesSection.ctaLabel}</span>
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </RestaurantCta>
                </div>

                {/* Photographed Highlight Dishes — Controlled Editorial Trio */}
                <div className="mt-10 grid gap-8 md:grid-cols-3">
                  {featuredMenu.photographed.map((dish) => {
                    const categoryLabel =
                      featuredMenu.categoryNamesById[dish.categoryId] ?? '';
                    const dietaryLabels = dish.dietaryTags.map(
                      (tag) => DIETARY_TAG_META[tag].label
                    );

                    return (
                      <article key={dish.id} className="group flex flex-col">
                        {dish.image ? (
                          <MediaFrame aspect="4/3" className="mb-4">
                            <Image
                              src={dish.image.src}
                              alt={dish.image.alt}
                              fill
                              sizes="(max-width: 768px) 100vw, 33vw"
                              className="object-cover object-center transition-transform duration-[var(--duration-editorial)] ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
                            />
                          </MediaFrame>
                        ) : null}
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="font-[family-name:var(--font-display)] text-2xl leading-snug text-[var(--text-primary)]">
                            {dish.name}
                          </h3>
                          <span className="shrink-0 text-base font-medium text-[var(--text-primary)] tabular-nums">
                            {formatInrFromPaise(dish.pricePaise)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {dish.description}
                        </p>
                        <p className="mt-3 text-[11px] font-medium tracking-[var(--tracking-wide)] text-[var(--text-muted)] uppercase">
                          {categoryLabel} · {dietaryLabels.join(' · ')}
                        </p>
                      </article>
                    );
                  })}
                </div>

                {/* Print-Inspired Two-Column Editorial List */}
                <div className="mt-12 border-t border-[var(--border-hairline)] pt-10">
                  <p className="mb-6 text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--text-muted)] uppercase">
                    Additional Seasonal Plates &amp; Drinks
                  </p>
                  <div className="grid gap-x-12 gap-y-6 md:grid-cols-2">
                    {featuredMenu.printList.map((dish) => {
                      const categoryLabel =
                        featuredMenu.categoryNamesById[dish.categoryId] ?? '';
                      const dietaryLabels = dish.dietaryTags.map(
                        (tag) => DIETARY_TAG_META[tag].label
                      );

                      return (
                        <div
                          key={dish.id}
                          className="flex items-start justify-between gap-6 border-b border-[var(--border-hairline)] pb-5"
                        >
                          <div className="space-y-1">
                            <h3 className="font-[family-name:var(--font-display)] text-2xl leading-snug text-[var(--text-primary)]">
                              {dish.name}
                            </h3>
                            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                              {dish.description}
                            </p>
                            <p className="pt-1 text-[11px] font-medium tracking-[var(--tracking-wide)] text-[var(--text-muted)] uppercase">
                              {categoryLabel} · {dietaryLabels.join(' · ')}
                            </p>
                          </div>
                          <span className="shrink-0 pt-1 text-base font-medium text-[var(--text-primary)] tabular-nums">
                            {formatInrFromPaise(dish.pricePaise)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </EditorialContainer>
            </EditorialSection>
          ) : null}

          {/* 4. Dining Experience & Specialty Coffee Bar */}
          {visibility.diningExperience ? (
            <EditorialSection
              id="experience"
              spacing="md"
              surface="stone"
              className="restaurant-experience"
              data-story-reveal
            >
              <EditorialContainer>
                <SectionHeading
                  eyebrow={diningExperience.eyebrow}
                  title={diningExperience.title}
                  description={diningExperience.description}
                />

                <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
                  <article className="space-y-4 lg:col-span-7">
                    <MediaFrame aspect="16/9">
                      <Image
                        src={diningExperience.spaces[0].image.src}
                        alt={diningExperience.spaces[0].image.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover object-center"
                      />
                    </MediaFrame>
                    <div className="space-y-2 pt-1">
                      <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--accent-primary)] uppercase">
                        {diningExperience.spaces[0].eyebrow}
                      </p>
                      <h3 className="font-[family-name:var(--font-display)] text-3xl text-[var(--text-primary)]">
                        {diningExperience.spaces[0].title}
                      </h3>
                      <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                        {diningExperience.spaces[0].description}
                      </p>
                    </div>
                  </article>

                  <article className="space-y-4 lg:col-span-5 lg:pt-12">
                    <MediaFrame aspect="4/3">
                      <Image
                        src={diningExperience.spaces[1].image.src}
                        alt={diningExperience.spaces[1].image.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover object-center"
                      />
                    </MediaFrame>
                    <div className="space-y-2 pt-1">
                      <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--accent-secondary)] uppercase">
                        {diningExperience.spaces[1].eyebrow}
                      </p>
                      <h3 className="font-[family-name:var(--font-display)] text-3xl text-[var(--text-primary)]">
                        {diningExperience.spaces[1].title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                        {diningExperience.spaces[1].description}
                      </p>
                    </div>
                  </article>
                </div>
              </EditorialContainer>
            </EditorialSection>
          ) : null}

          {/* 5. Gallery Preview (pulled from canonical gallery dataset) */}
          {visibility.galleryPreview ? (
            <EditorialSection
              id="gallery"
              spacing="md"
              surface="canvas"
              className="restaurant-gallery-preview"
              data-story-reveal
            >
              <EditorialContainer>
                <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 md:flex-row md:items-end md:justify-between">
                  <SectionHeading
                    eyebrow={galleryPreviewSection.eyebrow}
                    title={galleryPreviewSection.title}
                    description={galleryPreviewSection.description}
                    withRule={false}
                  />
                  <RestaurantCta
                    asChild
                    tone="secondary"
                    className="shrink-0 self-start md:self-end"
                  >
                    <Link href={galleryPreviewSection.ctaHref}>
                      <span>{galleryPreviewSection.ctaLabel}</span>
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </RestaurantCta>
                </div>

                <div className="mt-10 grid gap-6 md:grid-cols-12 md:items-start">
                  <div className="md:col-span-6">
                    <MediaFrame aspect="3/2" caption={galleryPreview[0]?.caption}>
                      {galleryPreview[0] ? (
                        <Image
                          src={galleryPreview[0].image.src}
                          alt={galleryPreview[0].image.alt}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover object-center"
                        />
                      ) : null}
                    </MediaFrame>
                  </div>
                  <div className="md:col-span-3">
                    <MediaFrame aspect="3/4" caption={galleryPreview[1]?.caption}>
                      {galleryPreview[1] ? (
                        <Image
                          src={galleryPreview[1].image.src}
                          alt={galleryPreview[1].image.alt}
                          fill
                          sizes="(max-width: 768px) 100vw, 25vw"
                          className="object-cover object-center"
                        />
                      ) : null}
                    </MediaFrame>
                  </div>
                  <div className="md:col-span-3">
                    <MediaFrame aspect="3/4" caption={galleryPreview[2]?.caption}>
                      {galleryPreview[2] ? (
                        <Image
                          src={galleryPreview[2].image.src}
                          alt={galleryPreview[2].image.alt}
                          fill
                          sizes="(max-width: 768px) 100vw, 25vw"
                          className="object-cover object-center"
                        />
                      ) : null}
                    </MediaFrame>
                  </div>
                </div>
              </EditorialContainer>
            </EditorialSection>
          ) : null}

          {/* 6. Visit & Reservation Preview */}
          {visibility.visitAndReserve ? (
            <EditorialSection id="visit" spacing="md" surface="stone">
              <EditorialContainer>
                <EditorialGrid columns="asymmetric" className="items-start gap-y-10">
                  <div className="space-y-6 lg:col-span-6">
                    <SectionHeading
                      eyebrow={visitAndReserve.eyebrow}
                      title={visitAndReserve.title}
                      description={visitAndReserve.description}
                      withRule={false}
                    />

                    <div className="border-t border-[var(--border-hairline)] pt-5">
                      <p className="mb-3 text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--text-muted)] uppercase">
                        Hours of Service
                      </p>
                      <dl className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                        {visitAndReserve.hours.map((row) => (
                          <div
                            key={row.days}
                            className="flex flex-col justify-between gap-1 py-3 text-sm sm:flex-row sm:items-baseline"
                          >
                            <dt className="font-medium text-[var(--text-primary)]">
                              {row.days}
                            </dt>
                            <dd className="text-[var(--text-secondary)] tabular-nums">
                              {row.hours}
                              {row.note ? (
                                <span className="ml-2 text-xs text-[var(--text-muted)]">
                                  · {row.note}
                                </span>
                              ) : null}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>

                  <div className="lg:col-span-5 lg:col-start-8">
                    <Surface variant="elevated" padding="lg" className="space-y-5">
                      <div className="space-y-1">
                        <p className="text-xs font-medium tracking-[var(--tracking-wider)] text-[var(--accent-primary)] uppercase">
                          Location &amp; Demo Contact
                        </p>
                        <h3 className="font-[family-name:var(--font-display)] text-2xl text-[var(--text-primary)]">
                          {identity.name} · {identity.neighborhood}
                        </h3>
                      </div>

                      <address className="space-y-1.5 text-sm leading-relaxed text-[var(--text-secondary)] not-italic">
                        <p>{visitAndReserve.contact.addressLine1}</p>
                        <p>{visitAndReserve.contact.addressLine2}</p>
                        <p className="pt-2 font-medium text-[var(--text-primary)] tabular-nums">
                          {visitAndReserve.contact.phoneDisplay}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {visitAndReserve.contact.email}
                        </p>
                      </address>

                      <Divider />

                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {visitAndReserve.reservationNote}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <RestaurantCta
                          asChild
                          tone="primary"
                          className="w-full sm:w-auto"
                        >
                          <Link href={visitAndReserve.reservationCtaHref}>
                            <span>{visitAndReserve.reservationCtaLabel}</span>
                            <ArrowRight aria-hidden="true" />
                          </Link>
                        </RestaurantCta>
                        <RestaurantCta
                          asChild
                          tone="secondary"
                          className="w-full sm:w-auto"
                        >
                          <Link href={visitAndReserve.enquiryCtaHref}>
                            <span>{visitAndReserve.enquiryCtaLabel}</span>
                          </Link>
                        </RestaurantCta>
                      </div>
                    </Surface>
                  </div>
                </EditorialGrid>
              </EditorialContainer>
            </EditorialSection>
          ) : null}
        </main>
      </CinematicHero>
    </RestaurantShell>
  );
}
