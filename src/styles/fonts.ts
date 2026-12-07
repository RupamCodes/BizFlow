import { DM_Sans, Geist_Mono, Instrument_Serif, Inter } from 'next/font/google';

export const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

export const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

export const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const dashboardFontVariables = `${inter.variable} ${geistMono.variable}`;
export const restaurantFontVariables = `${instrumentSerif.variable} ${dmSans.variable}`;
export const allFontVariables = `${dashboardFontVariables} ${restaurantFontVariables}`;
