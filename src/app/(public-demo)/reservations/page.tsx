import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ReservationExperience } from '@/components/site/reservation-experience';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { getRestaurantReservationConfig } from '@/modules/reservations/config';
import { parseReservationSearchParams } from '@/modules/reservations/schema';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface PublicDemoReservationsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const PRODUCTION_URL = 'https://saffron.rupam.dev';

export async function generateMetadata(): Promise<Metadata> {
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });

  if (!content) {
    return {
      title: 'Reservations Not Found | BizFlow',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `Reserve a Table — ${content.identity.name}`,
    description: `Submit a table reservation request for ${content.identity.name} in ${content.identity.city} (${content.identity.establishedNote}).`,
    robots: content.identity.isDemo
      ? { index: false, follow: false, nocache: true }
      : undefined,
    openGraph: {
      title: `Reserve a Table — ${content.identity.name} | Premium Restaurant Website Demo`,
      description: `Submit a table reservation request for ${content.identity.name} in ${content.identity.city}. Interactive reservation workflow with service period selection.`,
      type: 'website',
      url: `${PRODUCTION_URL}/reservations`,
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
      title: `Reserve a Table — ${content.identity.name} | Premium Restaurant Website Demo`,
      description: `Submit a table reservation request for ${content.identity.name} in ${content.identity.city}. Interactive reservation workflow with service period selection.`,
      images: [content.hero.image.src],
    },
    alternates: {
      canonical: `${PRODUCTION_URL}/reservations`,
    },
  };
}

export default async function PublicDemoReservationsPage({
  searchParams,
}: PublicDemoReservationsPageProps) {
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });
  const config = getRestaurantReservationConfig('saffron-and-salt');

  if (!content || !config) {
    notFound();
  }

  const now = new Date();
  const resolvedSearch = await searchParams;
  const parsedParams = parseReservationSearchParams(resolvedSearch, config, now);

  return (
    <RestaurantShell content={content} activeNavKey="reservations" publicDemo>
      <ReservationExperience
        businessSlug={content.identity.slug}
        businessName={content.identity.name}
        neighborhood={content.identity.neighborhood}
        config={config}
        hours={content.visitAndReserve.hours}
        supportingImage={{
          ...content.diningExperience.spaces[0].image,
          caption: 'The Courtyard Dining Room — lamp-lit tables for lunch and dinner.',
        }}
        initialNowIso={now.toISOString()}
        initialDate={parsedParams.requestedDate}
        initialGuestCount={parsedParams.guestCount}
        initialParamNotice={parsedParams.notice}
      />
    </RestaurantShell>
  );
}
