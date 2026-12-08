import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RestaurantHomepage } from '@/components/site/restaurant-homepage';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { getHomepageGalleryPreview } from '@/modules/gallery/demo-gallery';
import { getFeaturedMenuSections } from '@/modules/menu/queries';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface TenantSitePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: TenantSitePageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug, { publicDemo: false });

  if (!content) {
    return {
      title: 'Restaurant Not Found | BizFlow',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${content.identity.name} — ${content.identity.concept}`,
    description: `${content.hero.subheadline} (${content.identity.establishedNote})`,
    robots: content.identity.isDemo
      ? { index: false, follow: false, nocache: true }
      : undefined,
    openGraph: {
      title: `${content.identity.name} | ${content.identity.neighborhood}, ${content.identity.city}`,
      description: content.hero.subheadline,
      type: 'website',
    },
  };
}

export default async function TenantSitePage({ params }: TenantSitePageProps) {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug, { publicDemo: false });
  const featuredMenu = getFeaturedMenuSections(slug);

  if (!content || !featuredMenu) {
    notFound();
  }

  const galleryPreview = getHomepageGalleryPreview(slug);

  return (
    <RestaurantShell content={content} activeNavKey="home" overlayHero publicDemo={false}>
      <RestaurantHomepage
        content={content}
        featuredMenu={featuredMenu}
        galleryPreview={galleryPreview}
      />
    </RestaurantShell>
  );
}
