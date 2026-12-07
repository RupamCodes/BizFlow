import { allFontVariables } from '@/styles/fonts';

export default function AuthGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div data-theme="dashboard" className={allFontVariables}>
      {children}
    </div>
  );
}
