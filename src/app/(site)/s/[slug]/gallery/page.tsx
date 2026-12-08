import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GalleryExperience } from '@/components/site/gallery-experience';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { getRestaurantGallery } from '@/modules/gallery/demo-gallery';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface TenantGalleryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: TenantGalleryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug);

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
  };
}

export default async function TenantGalleryPage({ params }: TenantGalleryPageProps) {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug);
  const gallery = getRestaurantGallery(slug);

  if (!content || !gallery) {
    notFound();
  }

  return (
    <RestaurantShell content={content} activeNavKey="gallery" publicDemo={false}>
      <GalleryExperience
        businessSlug={content.identity.slug}
        businessName={content.identity.name}
        neighborhood={content.identity.neighborhood}
        gallery={gallery}
      />
    </RestaurantShell>
  );
}
