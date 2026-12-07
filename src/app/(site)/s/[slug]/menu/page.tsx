import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MenuExperience } from '@/components/site/menu-experience';
import { RestaurantShell } from '@/components/site/restaurant-shell';
import { isDietaryTag } from '@/modules/menu/filters';
import { getRestaurantMenu } from '@/modules/menu/queries';
import type { DietaryTag } from '@/modules/menu/types';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface TenantMenuPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function pickString(value: string | string[] | undefined): string | undefined {
  return typeof value === 'string' ? value : undefined;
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
  const rawCategory = pickString(resolvedSearch.category);
  const rawQuery = pickString(resolvedSearch.q);
  const rawDietary = pickString(resolvedSearch.dietary);

  const initialCategorySlug =
    rawCategory && menu.categories.some((c) => c.slug === rawCategory && c.isVisible)
      ? rawCategory
      : 'all';

  const initialDietary: DietaryTag[] = rawDietary
    ? rawDietary
        .split(',')
        .map((t) => t.trim())
        .filter(isDietaryTag)
    : [];

  return (
    <RestaurantShell content={content} activeNavKey="menu">
      <MenuExperience
        businessName={content.identity.name}
        neighborhood={content.identity.neighborhood}
        menu={menu}
        initialCategorySlug={initialCategorySlug}
        initialQuery={rawQuery ?? ''}
        initialDietary={initialDietary}
      />
    </RestaurantShell>
  );
}
