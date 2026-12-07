import { restaurantFontVariables } from '@/styles/fonts';

export default function SiteGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div data-theme="restaurant" className={restaurantFontVariables}>
      {children}
    </div>
  );
}
