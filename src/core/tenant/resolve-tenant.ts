/**
 * Tenant slug validation and explicit demo tenant registry.
 * Database-backed tenant resolution will replace the static registry in Phase 05.
 */

export interface TenantProfile {
  slug: string;
  name: string;
  tagline: string;
  city: string;
  neighborhood: string;
  currency: 'INR';
  theme: 'restaurant';
}

const TENANT_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const DEMO_TENANTS: Readonly<Record<string, TenantProfile>> = {
  'saffron-and-salt': {
    slug: 'saffron-and-salt',
    name: 'Saffron & Salt',
    tagline: 'Contemporary Coastal & Regional Indian Dining Room',
    city: 'Bengaluru',
    neighborhood: 'Indiranagar, 100 Feet Road',
    currency: 'INR',
    theme: 'restaurant',
  },
};

export function isValidTenantSlug(slug: string): boolean {
  return slug.length >= 2 && slug.length <= 64 && TENANT_SLUG_PATTERN.test(slug);
}

export function getDefaultTenantSlug(): string {
  return process.env.NEXT_PUBLIC_DEFAULT_TENANT_SLUG || 'saffron-and-salt';
}

export function listDemoTenants(): readonly TenantProfile[] {
  return Object.values(DEMO_TENANTS);
}

export function resolveTenantBySlug(slug: string): TenantProfile | null {
  if (!isValidTenantSlug(slug)) {
    return null;
  }

  return DEMO_TENANTS[slug] ?? null;
}
