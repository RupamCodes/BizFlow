import type { Metadata } from 'next';
import { QrManagerWorkspace } from '@/components/dashboard/qr-manager-workspace';

export const metadata: Metadata = {
  title: 'Menu QR Code & Table Signage',
  description:
    'Generate local high-contrast PNG and SVG QR codes and print-ready hospitality table signage for Saffron & Salt.',
};

export default function DashboardMenuQrPage() {
  return <QrManagerWorkspace configuredAppUrl={process.env.NEXT_PUBLIC_APP_URL} />;
}
