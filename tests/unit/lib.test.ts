import { describe, expect, it } from 'vitest';
import { isValidTenantSlug } from '@/core/tenant/resolve-tenant';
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

describe('isValidTenantSlug', () => {
  it('accepts valid lowercase hyphenated slugs', () => {
    expect(isValidTenantSlug('saffron-and-salt')).toBe(true);
    expect(isValidTenantSlug('cafe99')).toBe(true);
  });

  it('rejects uppercase, spaces, or invalid characters', () => {
    expect(isValidTenantSlug('Saffron')).toBe(false);
    expect(isValidTenantSlug('saffron_salt')).toBe(false);
    expect(isValidTenantSlug('a')).toBe(false);
  });
});

describe('cn', () => {
  it('merges conflicting Tailwind utilities cleanly', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });
});
