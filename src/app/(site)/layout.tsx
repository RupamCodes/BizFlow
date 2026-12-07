import { ThemeScope } from '@/components/ui/theme-scope';
import { restaurantFontVariables } from '@/styles/fonts';

export default function SiteGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ThemeScope theme="restaurant" className={restaurantFontVariables}>
      {children}
    </ThemeScope>
  );
}
