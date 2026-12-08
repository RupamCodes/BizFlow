import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MenuExperience } from '@/components/site/menu-experience';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { parseMenuSearchParams } from '@/modules/menu/filters';
import { getRestaurantMenu } from '@/modules/menu/queries';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface TenantMenuPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: TenantMenuPageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug);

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
  };
}

export default async function TenantMenuPage({
  params,
  searchParams,
}: TenantMenuPageProps) {
  const { slug } = await params;
  const content = getRestaurantSiteContent(slug);
  const menu = getRestaurantMenu(slug);

  if (!content || !menu) {
    notFound();
  }

  const resolvedSearch = await searchParams;
  const parsed = parseMenuSearchParams(resolvedSearch, menu.categories);

  return (
    <RestaurantShell content={content} activeNavKey="menu" publicDemo={false}>
      <MenuExperience
        businessName={content.identity.name}
        neighborhood={content.identity.neighborhood}
        reserveHref={`/s/${content.identity.slug}/reservations`}
        menu={menu}
        initialCategorySlug={parsed.categorySlug}
        initialQuery={parsed.query}
        initialDietary={parsed.dietary}
        initialParamNotice={parsed.notice}
      />
    </RestaurantShell>
  );
}
