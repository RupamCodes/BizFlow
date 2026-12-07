import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BizFlow',
  description:
    'Modular business management and hospitality web platform for small and medium businesses.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
