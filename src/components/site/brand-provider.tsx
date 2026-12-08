'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import type { BrandIdentity } from '@/core/config/restaurant-config';

interface BrandProviderProps {
  brand: BrandIdentity;
  children: ReactNode;
}

/**
 * Injects brand design tokens as CSS custom properties on the document root.
 * This allows components to use var(--color-primary), etc. which will resolve
 * to the tenant's specific brand colors.
 */
export function BrandProvider({ brand, children }: BrandProviderProps) {
  useEffect(() => {
    const root = document.documentElement;

    // Apply all design tokens from brand configuration
    const tokens = brand.designTokens || {};

    // Brand-specific colors
    const brandTokens: Record<string, string> = {
      '--color-primary': brand.primaryColor,
      '--color-primary-hover': brand.primaryColorHover,
      '--color-primary-foreground': brand.primaryColorForeground,
      '--color-secondary': brand.secondaryColor,
      '--color-secondary-hover': brand.secondaryColorHover,
      '--color-secondary-foreground': brand.secondaryColorForeground,
      '--color-accent': brand.accentColor,
      '--color-accent-hover': brand.accentColorHover,
      '--color-accent-foreground': brand.accentColorForeground,
      '--color-background': brand.backgroundColor,
      '--color-foreground': brand.textPrimaryColor,
      '--color-muted': brand.backgroundColor, // Will be overridden by tokens if provided
      '--color-muted-foreground': brand.textMutedColor,
      '--color-border': brand.borderSubtleColor,
      '--color-ring': brand.primaryColor,
      '--color-card': brand.surfaceColor,
      '--color-card-foreground': brand.textPrimaryColor,
      '--color-popover': brand.elevatedSurfaceColor,
      '--color-popover-foreground': brand.textPrimaryColor,
      '--color-success': '#2E7D32',
      '--color-warning': '#D99532',
      '--color-error': '#C62828',
      '--color-info': '#1565C0',
      // Semantic aliases
      '--bg-canvas': brand.backgroundColor,
      '--bg-surface': brand.surfaceColor,
      '--bg-elevated': brand.elevatedSurfaceColor,
      '--text-primary': brand.textPrimaryColor,
      '--text-secondary': brand.textSecondaryColor,
      '--text-muted': brand.textMutedColor,
      '--text-inverse': brand.textInverseColor,
      '--border-subtle': brand.borderSubtleColor,
      '--border-emphasis': brand.borderEmphasisColor,
      '--focus-ring': brand.primaryColor,
      // Typography
      '--font-display': brand.fontDisplay,
      '--font-body': brand.fontBody,
      '--font-mono': brand.fontMono,
    };

    // Merge with any additional tokens from config
    const allTokens = { ...brandTokens, ...tokens };

    // Apply all tokens
    for (const [key, value] of Object.entries(allTokens)) {
      root.style.setProperty(key, value);
    }

    // Store original values for cleanup
    const originalStyles = new Map<string, string | null>();
    for (const key of Object.keys(allTokens)) {
      originalStyles.set(key, root.style.getPropertyValue(key) || null);
    }

    return () => {
      // Restore original values on unmount
      for (const [key, originalValue] of originalStyles) {
        if (originalValue) {
          root.style.setProperty(key, originalValue);
        } else {
          root.style.removeProperty(key);
        }
      }
    };
  }, [brand]);

  return <>{children}</>;
}