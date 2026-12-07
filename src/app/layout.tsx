import type { Metadata } from 'next';
import './globals.css';
import { MotionProvider } from '@/components/motion/motion-provider';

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
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
