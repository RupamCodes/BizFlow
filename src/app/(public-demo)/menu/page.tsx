import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MenuExperience } from '@/components/site/menu-experience';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { parseMenuSearchParams } from '@/modules/menu/filters';
import { getRestaurantMenu } from '@/modules/menu/queries';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface PublicDemoMenuPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const PRODUCTION_URL = 'https://saffron.rupam.dev';

export async function generateMetadata(): Promise<Metadata> {
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });

  if (!content) {
    return {
      title: 'Menu Not Found | BizFlow',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `Digital Menu — ${content.identity.name}`,
    description: `Browse the seasonal kitchen and coffee bar menu for ${content.identity.name} (${content.identity.establishedNote}).`,
    robots: content.identity.isDemo
      ? { index: false, follow: false, nocache: true }
      : undefined,
    openGraph: {
      title: `Digital Menu — ${content.identity.name} | Premium Restaurant Website Demo`,
      description: `Browse the seasonal kitchen and coffee bar menu for ${content.identity.name}. Interactive digital menu with dietary filters and QR code access.`,
      type: 'website',
      url: `${PRODUCTION_URL}/menu`,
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
      title: `Digital Menu — ${content.identity.name} | Premium Restaurant Website Demo`,
      description: `Browse the seasonal kitchen and coffee bar menu for ${content.identity.name}. Interactive digital menu with dietary filters and QR code access.`,
      images: [content.hero.image.src],
    },
    alternates: {
      canonical: `${PRODUCTION_URL}/menu`,
    },
  };
}

export default async function PublicDemoMenuPage({
  searchParams,
}: PublicDemoMenuPageProps) {
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });
  const menu = getRestaurantMenu('saffron-and-salt');

  if (!content || !menu) {
    notFound();
  }

  const resolvedSearch = await searchParams;
  const parsed = parseMenuSearchParams(resolvedSearch, menu.categories);

  return (
    <RestaurantShell content={content} activeNavKey="menu" publicDemo>
      <MenuExperience
        businessName={content.identity.name}
        neighborhood={content.identity.neighborhood}
        reserveHref="/reservations"
        menu={menu}
        initialCategorySlug={parsed.categorySlug}
        initialQuery={parsed.query}
        initialDietary={parsed.dietary}
        initialParamNotice={parsed.notice}
      />
    </RestaurantShell>
  );
}
