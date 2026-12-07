import { notFound } from 'next/navigation';
import { allFontVariables } from '@/styles/fonts';

export default function DevDesignSystemLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return <div className={allFontVariables}>{children}</div>;
}
