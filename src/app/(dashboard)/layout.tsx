import type { Metadata } from 'next';
import { ThemeScope } from '@/components/ui/theme-scope';
import { dashboardFontVariables } from '@/styles/fonts';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function DashboardGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ThemeScope theme="dashboard" className={dashboardFontVariables}>
      {children}
    </ThemeScope>
  );
}
