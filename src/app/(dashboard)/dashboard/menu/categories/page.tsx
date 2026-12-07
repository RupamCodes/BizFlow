import type { Metadata } from 'next';
import { CategoryManagerWorkspace } from '@/components/dashboard/category-manager-workspace';

export const metadata: Metadata = {
  title: 'Menu Categories',
  description:
    'Organize menu sections, visibility states, display ordering, and safe deletion rules for Saffron & Salt.',
};

export default function DashboardMenuCategoriesPage() {
  return <CategoryManagerWorkspace />;
}
