import { describe, expect, it } from 'vitest';
import { buttonVariants } from '@/components/ui/button';
import {
  isValidTenantSlug,
  listDemoTenants,
  resolveTenantBySlug,
} from '@/core/tenant/resolve-tenant';
import { cn } from '@/lib/cn';
import { formatInrFromPaise } from '@/lib/currency';

describe('formatInrFromPaise', () => {
  it('formats whole rupee amounts without trailing decimals', () => {
    expect(formatInrFromPaise(45000)).toBe('₹450');
    expect(formatInrFromPaise(125000)).toBe('₹1,250');
  });

  it('formats fractional paise amounts with two decimals', () => {
    expect(formatInrFromPaise(45050)).toBe('₹450.50');
  });

  it('throws on non-finite values', () => {
    expect(() => formatInrFromPaise(Number.NaN)).toThrow(RangeError);
  });
});

describe('tenant resolution', () => {
  it('accepts valid lowercase hyphenated slugs', () => {
    expect(isValidTenantSlug('saffron-and-salt')).toBe(true);
    expect(isValidTenantSlug('cafe99')).toBe(true);
  });

  it('rejects uppercase, underscores, or short slugs', () => {
    expect(isValidTenantSlug('Saffron')).toBe(false);
    expect(isValidTenantSlug('saffron_salt')).toBe(false);
    expect(isValidTenantSlug('a')).toBe(false);
  });

  it('resolves known demo tenants and returns null for unknown or malformed slugs', () => {
    const saffron = resolveTenantBySlug('saffron-and-salt');
    expect(saffron).not.toBeNull();
    expect(saffron?.name).toBe('Saffron & Salt');
    expect(saffron?.currency).toBe('INR');

    expect(resolveTenantBySlug('unknown-restaurant')).toBeNull();
    expect(resolveTenantBySlug('INVALID_SLUG')).toBeNull();
    expect(listDemoTenants().length).toBeGreaterThanOrEqual(1);
  });
});

describe('cn & buttonVariants', () => {
  it('merges conflicting Tailwind utilities cleanly', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });

  it('produces semantic CSS token classes for button variants', () => {
    const primary = buttonVariants({ variant: 'primary', size: 'md' });
    const destructive = buttonVariants({ variant: 'destructive', size: 'sm' });

    expect(primary).toContain('bg-[var(--accent-primary)]');
    expect(destructive).toContain('bg-[var(--destructive-solid)]');
  });
});
