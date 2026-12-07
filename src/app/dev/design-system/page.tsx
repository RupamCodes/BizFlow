import { notFound } from 'next/navigation';
import {
  DesignSystemPreview,
  type PreviewView,
} from '@/components/dev/design-system-preview';
import type { ThemeMode, ThemeName } from '@/components/ui/theme-scope';

export const dynamic = 'force-dynamic';

interface DesignSystemPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function pickString(value: string | string[] | undefined): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

export default async function DevDesignSystemPage({
  searchParams,
}: DesignSystemPageProps) {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  const resolved = await searchParams;
  const rawTheme = pickString(resolved.theme);
  const rawMode = pickString(resolved.mode);
  const rawView = pickString(resolved.view);

  const initialTheme: ThemeName = rawTheme === 'restaurant' ? 'restaurant' : 'dashboard';
  const initialMode: ThemeMode =
    initialTheme === 'dashboard' && rawMode === 'dark' ? 'dark' : 'light';
  const initialView: PreviewView =
    rawView === 'dashboard-shell' || rawView === 'restaurant-editorial'
      ? rawView
      : 'tokens';

  return (
    <DesignSystemPreview
      initialTheme={initialTheme}
      initialMode={initialMode}
      initialView={initialView}
    />
  );
}
