import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RestaurantHomepage } from '@/components/site/restaurant-homepage';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { getHomepageGalleryPreview } from '@/modules/gallery/demo-gallery';
import { getFeaturedMenuSections } from '@/modules/menu/queries';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

const PRODUCTION_URL = 'https://saffron.rupam.dev';

export async function generateMetadata(): Promise<Metadata> {
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });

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
      title: 'Saffron & Salt — Premium Restaurant Website Demo',
      description:
        'Explore a modern restaurant website featuring interactive digital menus, cinematic design, galleries and reservation experiences. Designed and developed by Rupam Dolui.',
      type: 'website',
      url: PRODUCTION_URL,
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
      title: 'Saffron & Salt — Premium Restaurant Website Demo',
      description:
        'Explore a modern restaurant website featuring interactive digital menus, cinematic design, galleries and reservation experiences. Designed and developed by Rupam Dolui.',
      images: [content.hero.image.src],
    },
    alternates: {
      canonical: PRODUCTION_URL,
    },
  };
}

export default async function PublicDemoHomePage() {
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });
  const featuredMenu = getFeaturedMenuSections('saffron-and-salt');

  if (!content || !featuredMenu) {
    notFound();
  }

  const galleryPreview = getHomepageGalleryPreview('saffron-and-salt');

  return (
    <RestaurantShell content={content} activeNavKey="home" overlayHero publicDemo>
      <RestaurantHomepage
        content={content}
        featuredMenu={featuredMenu}
        galleryPreview={galleryPreview}
      />
    </RestaurantShell>
  );
}
