import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { CinematicHero } from '@/components/site/cinematic-hero';
import { DishStage } from '@/components/site/dish-stage';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { formatInrFromPaise } from '@/lib/currency';
import type { GalleryEntry } from '@/modules/gallery/types';
import { DIETARY_TAG_META, type MenuItem } from '@/modules/menu/types';
import type { RestaurantSiteContent } from '@/modules/website/types';

export interface RestaurantHomepageProps {
  content: RestaurantSiteContent;
  featuredMenu: {
    photographed: readonly MenuItem[];
    printList: readonly MenuItem[];
    categoryNamesById: Readonly<Record<string, string>>;
  };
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

  const courtyardSpace = diningExperience.spaces[0];
  const coffeeSpace = diningExperience.spaces[1];

  return (
    <RestaurantShell content={content} activeNavKey="home">
      <CinematicHero>
        <main>
          {/* CHAPTER 01 — THE ARRIVAL (Black Cherry Cinematic Viewport) */}
          {visibility.hero ? (
            <section
              aria-label="Saffron and Salt introduction"
              className="relative overflow-hidden bg-[#190F12] px-4 pt-6 pb-12 text-[#F3E9D8] sm:px-8 sm:pt-10 sm:pb-16"
            >
              <div className="mx-auto max-w-[var(--container-editorial)] space-y-6">
                {/* Editorial Top Coordinates */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C3A272]/25 pb-3.5 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[#D5C4B1] uppercase">
                  <span>01 · {hero.eyebrow}</span>
                  <span className="text-[#C3A272]">The Art of Slow Dining</span>
                </div>

                {/* Layered Inset Photographic Stage + Overlaid Monumental Display */}
                <div className="relative min-h-[490px] overflow-hidden rounded-[var(--radius-sm)] border border-[#C3A272]/35 bg-[#120A0D] sm:min-h-[650px]">
                  <div data-hero-aperture className="absolute inset-0">
                    <Image
                      data-hero-image
                      src={hero.image.src}
                      alt={hero.image.alt}
                      fill
                      priority
                      loading="eager"
                      sizes="100vw"
                      className="photo-editorial-grade object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-b from-[#190F12]/72 via-[#190F12]/48 to-[#190F12]/92"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(25,15,18,0.68)_100%)]"
                    />
                  </div>

                  {/* Delicate Corner Gold Brackets */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 left-4 z-10 size-5 border-t border-l border-[#C3A272]/60"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 right-4 z-10 size-5 border-t border-r border-[#C3A272]/60"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-4 left-4 z-10 size-5 border-b border-l border-[#C3A272]/60"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 bottom-4 z-10 size-5 border-r border-b border-[#C3A272]/60"
                  />

                  <div className="relative z-10 flex min-h-[490px] flex-col justify-between p-6 sm:min-h-[650px] sm:p-12 lg:p-16">
                    <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#D5C4B1]/90 uppercase">
                      <span>
                        {identity.neighborhood} · {identity.city}
                      </span>
                      <span className="hidden sm:inline">
                        Regional Dining &amp; Coffee Counter
                      </span>
                    </div>

                    <div className="my-auto max-w-4xl py-6 sm:py-8">
                      <p
                        data-hero-reveal
                        className="mb-4 font-[family-name:var(--font-mono)] text-[10.5px] tracking-[0.2em] text-[#C3A272] uppercase"
                      >
                        Contemporary Indian Kitchen · Coffee Room
                      </p>
                      <h1
                        data-hero-reveal
                        className="font-[family-name:var(--font-display)] text-[clamp(2.85rem,7.8vw,6.8rem)] leading-[0.99] font-normal tracking-[-0.02em] text-[#F3E9D8] sm:leading-[0.94]"
                      >
                        A table worth{' '}
                        <em className="italic text-[#C3A272]">slowing down</em> for.
                      </h1>
                    </div>

                    <div className="flex flex-col justify-between gap-6 border-t border-[#C3A272]/30 pt-5 md:flex-row md:items-end">
                      <div data-hero-reveal className="max-w-xl space-y-2">
                        <p className="max-w-md text-sm leading-relaxed text-[#F3E9D8]/90">
                          {hero.subheadline}
                        </p>
                        <p className="font-[family-name:var(--font-mono)] text-[10px] leading-relaxed tracking-[0.08em] text-[#C3A272] uppercase">
                          {hero.hoursSummary}
                        </p>
                      </div>

                      <div data-hero-reveal className="flex flex-wrap items-center gap-3">
                        <Link
                          href={hero.primaryCtaHref}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[#A34537] bg-[#A34537] px-5 py-2.5 text-xs font-medium tracking-[0.12em] text-[#FBF6EE] uppercase transition-colors hover:border-[#C3A272] hover:bg-[#873529]"
                        >
                          <span>{hero.primaryCtaLabel}</span>
                          <ArrowRight className="size-3.5" aria-hidden="true" />
                        </Link>
                        <Link
                          href={hero.secondaryCtaHref}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] border border-[#F3E9D8]/45 bg-[#190F12]/55 px-5 py-2.5 text-xs font-medium tracking-[0.12em] text-[#F3E9D8] uppercase backdrop-blur-xs transition-colors hover:border-[#C3A272] hover:bg-[#481923]"
                        >
                          <span>{hero.secondaryCtaLabel}</span>
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Restrained Animated Scroll Indicator */}
                <div className="flex items-center justify-between pt-1">
                  <a
                    href="#story"
                    className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#D5C4B1] uppercase transition-colors hover:text-[#C3A272]"
                  >
                    <ArrowDown className="size-3.5 text-[#C3A272]" aria-hidden="true" />
                    <span>Continue Into The Journal</span>
                  </a>
                  <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#D5C4B1]/70 uppercase">
                    Plate 01 · Dusk Service
                  </span>
                </div>
              </div>
            </section>
          ) : null}

          {/* CHAPTER 02 — A DIFFERENT RHYTHM (Champagne Ivory Asymmetric Spread) */}
          {visibility.story ? (
            <section
              id="story"
              className="luxury-paper-grain bg-[var(--bg-canvas)] px-4 py-20 text-[var(--text-primary)] sm:px-8 sm:py-28"
            >
              <div className="mx-auto max-w-[var(--container-editorial)] space-y-14">
                <div
                  data-story-type
                  className="grid gap-6 border-b border-[var(--border-hairline)] pb-10 lg:grid-cols-12 lg:items-end"
                >
                  <div className="lg:col-span-9">
                    <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.16em] text-[var(--accent-primary)] uppercase">
                      02 · A Different Rhythm
                    </p>
                    <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(2.75rem,6vw,5.25rem)] leading-[0.95] font-normal tracking-[-0.02em] text-[#190F12]">
                      Rooted in tradition.{' '}
                      <em className="italic text-[#A34537]">Never ordinary.</em>
                    </h2>
                  </div>
                  <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.14em] text-[var(--accent-gold-ink)] uppercase lg:col-span-3 lg:text-right">
                    CHAPTER II · PHILOSOPHY
                  </p>
                </div>

                {/* Staggered Asymmetric 3-Column Magazine Spread */}
                <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                  {/* Left Large Portrait Feature */}
                  <figure data-story-image className="lg:col-span-5">
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[#190F12]">
                      <Image
                        data-story-parallax
                        src={story.image.src}
                        alt={story.image.alt}
                        fill
                        loading="eager"
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="photo-editorial-grade object-cover"
                      />
                    </div>
                    <figcaption className="mt-3 flex items-baseline justify-between gap-2 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                      <span>{story.image.caption}</span>
                      <span>FIG. 01</span>
                    </figcaption>
                  </figure>

                  {/* Middle Editorial Copy & Pillars */}
                  <div className="space-y-8 lg:col-span-4 lg:pt-8">
                    <p className="font-[family-name:var(--font-editorial-serif)] text-2xl leading-snug font-medium text-[#481923] italic">
                      “{story.title}”
                    </p>

                    <div className="space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {story.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>

                    <dl className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-strong)]">
                      {story.pillars.map((pillar, index) => (
                        <div key={pillar.title} className="space-y-1 py-4">
                          <dt className="flex items-baseline gap-2.5 font-[family-name:var(--font-display)] text-lg font-medium text-[#190F12]">
                            <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#A34537]">
                              0{index + 1}
                            </span>
                            <span>{pillar.title}</span>
                          </dt>
                          <dd className="pl-6 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {pillar.detail}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {/* Right Dropped Craft Inset */}
                  <figure data-story-image className="lg:col-span-3 lg:mt-24">
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[#190F12]">
                      <Image
                        src="/images/tenants/saffron-and-salt/craft-chillies.jpg"
                        alt="Whole sun-dried coastal chillies beside woven jute sacks"
                        fill
                        loading="eager"
                        sizes="(max-width: 1024px) 100vw, 25vw"
                        className="photo-editorial-grade object-cover"
                      />
                    </div>
                    <figcaption className="mt-3 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                      FIG. 02 · Sun-Dried Coastal Harvest
                    </figcaption>
                  </figure>
                </div>
              </div>
            </section>
          ) : null}

          {/* CHAPTER 03 — THE CULINARY ATELIER (Interactive Dish Stage + Print Ledger) */}
          {visibility.signatureDishes ? (
            <section
              id="signature-dishes"
              className="border-y border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-20 sm:px-8 sm:py-28"
            >
              <div className="mx-auto max-w-[var(--container-editorial)] space-y-12">
                <header
                  data-story-type
                  className="flex flex-col justify-between gap-6 border-b border-[var(--border-strong)] pb-8 md:flex-row md:items-end"
                >
                  <div className="max-w-2xl space-y-2.5">
                    <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.16em] text-[var(--accent-primary)] uppercase">
                      03 · The Culinary Atelier
                    </p>
                    <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[0.96] font-normal tracking-[-0.02em] text-[#190F12]">
                      {signatureDishesSection.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                      {signatureDishesSection.description}
                    </p>
                  </div>

                  <Link
                    href={signatureDishesSection.ctaHref}
                    className="inline-flex shrink-0 items-center gap-2 border-b border-[#190F12] pb-1.5 font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.12em] text-[#190F12] uppercase transition-colors hover:border-[#A34537] hover:text-[#A34537]"
                  >
                    <span>{signatureDishesSection.ctaLabel}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </header>

                <DishStage
                  dishes={featuredMenu.photographed}
                  categoryNamesById={featuredMenu.categoryNamesById}
                />

                {/* Restrained Seasonal Folio Listing */}
                <div className="pt-6">
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                    <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.16em] text-[var(--accent-gold-ink)] uppercase">
                      Additional Seasonal Plates &amp; Pours (INR)
                    </p>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                      Printed Ledger Selection
                    </span>
                  </div>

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
                            <h3 className="font-[family-name:var(--font-display)] text-2xl font-medium text-[#190F12]">
                              {dish.name}
                            </h3>
                            <span
                              aria-hidden="true"
                              className="menu-leader-dots min-w-4 flex-1"
                            />
                            <span className="shrink-0 font-[family-name:var(--font-mono)] text-sm font-semibold text-[#190F12] tabular-nums">
                              {formatInrFromPaise(dish.pricePaise)}
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                            {dish.description}
                          </p>
                          <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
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

          {/* CHAPTER 04 — THE ATMOSPHERE (Oxblood Burgundy Spatial Immersion) */}
          {visibility.diningExperience ? (
            <section
              id="experience"
              data-atmosphere-pin
              className="relative overflow-hidden bg-[#481923] px-4 py-20 text-[#F3E9D8] sm:px-8 sm:py-28"
            >
              <div className="mx-auto max-w-[var(--container-editorial)] space-y-16">
                <header
                  data-story-type
                  className="grid gap-6 border-b border-[#C3A272]/25 pb-10 lg:grid-cols-12 lg:items-end"
                >
                  <div className="lg:col-span-8">
                    <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.18em] text-[#C3A272] uppercase">
                      04 · The Atmosphere
                    </p>
                    <h2 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(2.75rem,6vw,5.25rem)] leading-[0.95] font-normal">
                      Two rhythms{' '}
                      <em className="italic text-[#C3A272]">across the day.</em>
                    </h2>
                  </div>
                  <p className="text-sm leading-relaxed text-[#D5C4B1] sm:text-base lg:col-span-4">
                    {diningExperience.description}
                  </p>
                </header>

                {/* Overlapping Architectural Atmosphere Layout */}
                <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
                  {courtyardSpace ? (
                    <article data-atmosphere-card className="relative lg:col-span-7">
                      <div
                        data-story-image
                        className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[#C3A272]/35 bg-[#190F12]"
                      >
                        <Image
                          data-story-parallax
                          src={courtyardSpace.image.src}
                          alt={courtyardSpace.image.alt}
                          fill
                          loading="eager"
                          sizes="(max-width: 1024px) 100vw, 58vw"
                          className="photo-editorial-grade object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#190F12]/80 via-transparent to-transparent"
                        />
                      </div>

                      <div className="mt-5 rounded-[var(--radius-sm)] border border-[#C3A272]/30 bg-[#190F12] p-6 sm:p-8 lg:-mt-14 lg:ml-8 lg:max-w-lg lg:relative lg:z-10">
                        <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#C3A272] uppercase">
                          {courtyardSpace.serviceWindow}
                        </p>
                        <h3 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-normal text-[#F3E9D8]">
                          {courtyardSpace.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#D5C4B1]">
                          {courtyardSpace.description}
                        </p>
                      </div>
                    </article>
                  ) : null}

                  {coffeeSpace ? (
                    <article
                      data-atmosphere-card
                      className="space-y-6 lg:col-span-5 lg:mt-20"
                    >
                      <div
                        data-story-image
                        className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[#C3A272]/35 bg-[#190F12]"
                      >
                        <Image
                          src={coffeeSpace.image.src}
                          alt={coffeeSpace.image.alt}
                          fill
                          loading="eager"
                          sizes="(max-width: 1024px) 100vw, 42vw"
                          className="photo-editorial-grade object-cover"
                        />
                      </div>
                      <div className="border-t border-[#C3A272]/30 pt-4">
                        <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#C3A272] uppercase">
                          {coffeeSpace.serviceWindow}
                        </p>
                        <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-3xl font-normal text-[#F3E9D8]">
                          {coffeeSpace.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#D5C4B1]">
                          {coffeeSpace.description}
                        </p>
                      </div>
                    </article>
                  ) : null}
                </div>
              </div>
            </section>
          ) : null}

          {/* CHAPTER 05 — THE JOURNAL (Independent Photography Publication Spread) */}
          {visibility.galleryPreview ? (
            <section
              id="gallery"
              className="luxury-paper-grain bg-[var(--bg-canvas)] px-4 py-20 sm:px-8 sm:py-28"
            >
              <div className="mx-auto max-w-[var(--container-editorial)] space-y-12">
                <div className="flex flex-col justify-between gap-6 border-b border-[var(--border-strong)] pb-8 md:flex-row md:items-end">
                  <div className="max-w-xl space-y-3">
                    <p className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.16em] text-[var(--accent-primary)] uppercase">
                      05 · The Journal
                    </p>
                    <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.96] font-normal text-[#190F12]">
                      Inside the Kitchen <em className="italic">&amp; Dining Room.</em>
                    </h2>
                  </div>

                  <Link
                    href={galleryPreviewSection.ctaHref}
                    className="inline-flex shrink-0 items-center gap-2 border-b border-[#190F12] pb-1.5 font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.12em] text-[#190F12] uppercase transition-colors hover:border-[#A34537] hover:text-[#A34537]"
                  >
                    <span>{galleryPreviewSection.ctaLabel}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {/* Irregular Monograph Composition */}
                <div className="grid gap-8 md:grid-cols-12 md:items-start">
                  {galleryPreview.slice(0, 4).map((entry, idx) => {
                    const spanClasses =
                      [
                        'md:col-span-7',
                        'md:col-span-5 md:mt-16',
                        'md:col-span-5',
                        'md:col-span-7 md:-mt-6',
                      ][idx] ?? 'md:col-span-6';
                    const aspectClasses =
                      [
                        'aspect-[16/10]',
                        'aspect-[3/4]',
                        'aspect-[3/4]',
                        'aspect-[16/10]',
                      ][idx] ?? 'aspect-[4/3]';

                    return (
                      <Link
                        key={entry.id}
                        href={galleryPreviewSection.ctaHref}
                        className={`group block ${spanClasses}`}
                      >
                        <div
                          data-story-image
                          className={`relative ${aspectClasses} w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[#190F12]`}
                        >
                          <Image
                            src={entry.image.src}
                            alt={entry.image.alt}
                            fill
                            loading="eager"
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="photo-editorial-grade object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.04]"
                          />
                        </div>
                        <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-[var(--border-hairline)] pt-2.5">
                          <div>
                            <p className="font-[family-name:var(--font-display)] text-xl font-medium text-[#190F12] transition-colors group-hover:text-[#A34537]">
                              {entry.title}
                            </p>
                            <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                              {entry.caption}
                            </p>
                          </div>
                          <span className="shrink-0 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[var(--accent-gold-ink)]">
                            FIG. 0{idx + 1}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : null}

          {/* CHAPTER 06 — AN INVITATION (Dramatic Oxblood Burgundy Finale) */}
          {visibility.visitAndReserve ? (
            <section
              id="visit"
              className="relative overflow-hidden bg-gradient-to-br from-[#481923] via-[#341018] to-[#190F12] px-4 py-20 text-[#F3E9D8] sm:px-8 sm:py-28"
            >
              <div className="mx-auto grid max-w-[var(--container-editorial)] gap-12 lg:grid-cols-12 lg:items-center">
                <div className="space-y-6 lg:col-span-7">
                  <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.18em] text-[#C3A272] uppercase">
                    06 · An Invitation
                  </p>
                  <h2 className="font-[family-name:var(--font-display)] text-[clamp(3.25rem,7.2vw,6.25rem)] leading-[0.92] font-normal">
                    The evening <em className="italic text-[#C3A272]">is yours.</em>
                  </h2>
                  <p className="max-w-lg text-sm leading-relaxed text-[#D5C4B1] sm:text-base">
                    {visitAndReserve.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      href={visitAndReserve.reservationCtaHref}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-[var(--radius-sm)] border border-[#A34537] bg-[#A34537] px-6 py-3 text-xs font-medium tracking-[0.14em] text-[#FBF6EE] uppercase transition-colors hover:border-[#C3A272] hover:bg-[#873529]"
                    >
                      <span>{visitAndReserve.reservationCtaLabel}</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href={visitAndReserve.enquiryCtaHref}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-[var(--radius-sm)] border border-[#C3A272]/45 bg-transparent px-5 py-3 text-xs font-medium tracking-[0.12em] text-[#F3E9D8] uppercase transition-colors hover:border-[#F3E9D8] hover:bg-[#F3E9D8]/10"
                    >
                      <span>{visitAndReserve.enquiryCtaLabel}</span>
                    </Link>
                  </div>

                  <p className="max-w-lg text-xs leading-relaxed text-[#D5C4B1]/75">
                    {visitAndReserve.reservationNote}
                  </p>
                </div>

                {/* Right Inset Saffron Detail & Hours Folio */}
                <div className="grid gap-6 sm:grid-cols-12 sm:items-center lg:col-span-5 lg:block lg:space-y-6">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[#C3A272]/40 bg-[#190F12] sm:col-span-5">
                    <Image
                      src="/images/tenants/saffron-and-salt/saffron-kulhad.jpg"
                      alt="Kashmiri saffron filaments blooming inside a terracotta kulhad"
                      fill
                      loading="eager"
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="photo-editorial-grade object-cover object-center"
                    />
                  </div>

                  <aside
                    aria-label="Service schedule and address"
                    className="rounded-[var(--radius-sm)] border border-[#C3A272]/30 bg-[#190F12]/75 p-6 backdrop-blur-xs sm:col-span-7"
                  >
                    <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#C3A272] uppercase">
                      Table Windows &amp; Location
                    </p>
                    <dl className="mt-4 divide-y divide-[#C3A272]/15 text-xs">
                      {visitAndReserve.hours.map((row) => (
                        <div
                          key={row.days}
                          className="flex flex-wrap justify-between gap-2 py-2.5"
                        >
                          <dt className="font-medium text-[#F3E9D8]">{row.days}</dt>
                          <dd className="font-[family-name:var(--font-mono)] text-[#D5C4B1] tabular-nums">
                            {row.hours}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-4 border-t border-[#C3A272]/15 pt-4 text-xs leading-relaxed text-[#D5C4B1]">
                      <p className="font-medium text-[#F3E9D8]">
                        {identity.name} · {identity.neighborhood}
                      </p>
                      <p className="mt-1">{visitAndReserve.contact.addressLine1}</p>
                      <p>{visitAndReserve.contact.addressLine2}</p>
                    </div>
                  </aside>
                </div>
              </div>
            </section>
          ) : null}
        </main>
      </CinematicHero>
    </RestaurantShell>
  );
}
