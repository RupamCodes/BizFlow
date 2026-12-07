import type { Metadata } from 'next';
import { MenuManagerWorkspace } from '@/components/dashboard/menu-manager-workspace';
import { sanitizeRawSearchInput } from '@/modules/menu/filters';

export const metadata: Metadata = {
  title: 'Menu Manager',
  description:
    'Interactive restaurant menu management workspace for updating dishes, INR pricing, daily availability, and featured placements.',
};

interface DashboardMenuPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function DashboardMenuPage({
  searchParams,
}: DashboardMenuPageProps) {
  const resolved = await searchParams;
  const initialCategorySlug = sanitizeRawSearchInput(resolved.category).trim() || 'all';

  return (
    <MenuManagerWorkspace
      key={initialCategorySlug}
      initialCategorySlug={initialCategorySlug}
    />
  );
}
