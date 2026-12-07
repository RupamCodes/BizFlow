/**
 * Preliminary tenant slug validation helper.
 * Database-backed tenant resolution will be implemented in Phase 05.
 */
const TENANT_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidTenantSlug(slug: string): boolean {
  return slug.length >= 2 && slug.length <= 64 && TENANT_SLUG_PATTERN.test(slug);
}

export function getDefaultTenantSlug(): string {
  return process.env.NEXT_PUBLIC_DEFAULT_TENANT_SLUG || 'saffron-and-salt';
}
