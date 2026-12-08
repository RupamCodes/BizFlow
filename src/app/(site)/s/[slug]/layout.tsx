import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface TenantSlugLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: TenantSlugLayoutProps): Promise<Metadata> {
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
  };
}

export default async function TenantSlugLayout({
  children,
  params,
}: TenantSlugLayoutProps) {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug, { publicDemo: false });

  if (!content) {
    notFound();
  }

  return <>{children}</>;
}
