import { dashboardFontVariables } from '@/styles/fonts';

export default function DashboardGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div data-theme="dashboard" className={dashboardFontVariables}>
      {children}
    </div>
  );
}
