import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GalleryExperience } from '@/components/site/gallery-experience';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { getRestaurantGallery } from '@/modules/gallery/demo-gallery';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

const PRODUCTION_URL = 'https://saffron.rupam.dev';

export async function generateMetadata(): Promise<Metadata> {
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });

  if (!content) {
    return {
      title: 'Gallery Not Found | BizFlow',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `Gallery — ${content.identity.name}`,
    description: `Editorial photography of the dining room, coastal kitchen, and coffee counter at ${content.identity.name} (${content.identity.establishedNote}).`,
    robots: content.identity.isDemo
      ? { index: false, follow: false, nocache: true }
      : undefined,
    openGraph: {
      title: `Gallery — ${content.identity.name} | Premium Restaurant Website Demo`,
      description: `Editorial photography of the dining room, coastal kitchen, and coffee counter at ${content.identity.name}.`,
      type: 'website',
      url: `${PRODUCTION_URL}/gallery`,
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
      title: `Gallery — ${content.identity.name} | Premium Restaurant Website Demo`,
      description: `Editorial photography of the dining room, coastal kitchen, and coffee counter at ${content.identity.name}.`,
      images: [content.hero.image.src],
    },
    alternates: {
      canonical: `${PRODUCTION_URL}/gallery`,
    },
  };
}

import React from 'react';

export default async function PublicDemoGalleryPage(): Promise<React.ReactElement> {
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });
  const gallery = getRestaurantGallery('saffron-and-salt');

  if (!content || !gallery) {
    notFound();
  }

  return (
    <RestaurantShell content={content} activeNavKey="gallery" publicDemo>
      <GalleryExperience
        businessSlug={content.identity.slug}
        businessName={content.identity.name}
        neighborhood={content.identity.neighborhood}
        gallery={gallery}
      />
    </RestaurantShell>
  );
}
