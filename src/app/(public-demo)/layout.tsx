import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ThemeScope } from '@/components/ui/theme-scope';
import { restaurantFontStyle, restaurantFontVariables } from '@/styles/fonts';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';

interface PublicDemoLayoutProps {
  children: React.ReactNode;
}

export const metadata: Metadata = {
  metadataBase: new URL('https://saffron.rupam.dev'),
};

export default async function PublicDemoLayout({ children }: PublicDemoLayoutProps) {
  // Verify tenant exists for this deployment mode
  const content = getRestaurantSiteContent('saffron-and-salt', { publicDemo: true });

  if (!content) {
    notFound();
  }

  return (
    <ThemeScope
      theme="restaurant"
      className={restaurantFontVariables}
      style={restaurantFontStyle}
    >
      {children}
    </ThemeScope>
  );
}
