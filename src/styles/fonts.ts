import type * as React from 'react';
import {
  Bodoni_Moda,
  Bricolage_Grotesque,
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';

export const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-brand-display',
  display: 'swap',
});

export const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ui',
  display: 'swap',
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-code',
  display: 'swap',
});

export const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-journal-display',
  display: 'swap',
});

export const bodoniModa = Bodoni_Moda({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-luxury-display',
  display: 'swap',
});

export const dashboardFontVariables = `${bricolageGrotesque.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`;
export const restaurantFontVariables = `${bodoniModa.variable} ${cormorantGaramond.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`;
export const allFontVariables = `${bricolageGrotesque.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} ${cormorantGaramond.variable} ${bodoniModa.variable}`;

export const restaurantFontStyle = {
  '--font-luxury-display': bodoniModa.style.fontFamily,
  '--font-journal-display': cormorantGaramond.style.fontFamily,
  '--font-ui': plusJakartaSans.style.fontFamily,
  '--font-code': jetbrainsMono.style.fontFamily,
} as React.CSSProperties;
