import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RestaurantHomepage } from '@/components/site/restaurant-homepage';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface TenantSitePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: TenantSitePageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug);

  if (!content) {
    return {
      title: 'Restaurant Not Found | BizFlow',
    };
  }

  return {
    title: `${content.identity.name} — ${content.identity.concept}`,
    description: `${content.hero.subheadline} (${content.identity.establishedNote})`,
    openGraph: {
      title: `${content.identity.name} | ${content.identity.neighborhood}, ${content.identity.city}`,
      description: content.hero.subheadline,
      type: 'website',
    },
  };
}

export default async function TenantSitePage({ params }: TenantSitePageProps) {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug);

  if (!content) {
    notFound();
  }

  return <RestaurantHomepage content={content} />;
}
