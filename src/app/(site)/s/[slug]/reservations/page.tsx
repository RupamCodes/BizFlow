import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ReservationExperience } from '@/components/site/reservation-experience';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { getRestaurantReservationConfig } from '@/modules/reservations/config';
import { parseReservationSearchParams } from '@/modules/reservations/schema';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface TenantReservationsPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: TenantReservationsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug);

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
  };
}

export default async function TenantReservationsPage({
  params,
  searchParams,
}: TenantReservationsPageProps) {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug);
  const config = getRestaurantReservationConfig(slug);

  if (!content || !config) {
    notFound();
  }

  const now = new Date();
  const resolvedSearch = await searchParams;
  const parsedParams = parseReservationSearchParams(resolvedSearch, config, now);

  return (
    <RestaurantShell content={content} activeNavKey="reservations" publicDemo={false}>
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
