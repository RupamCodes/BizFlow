import { getDefaultTenantSlug, resolveTenantBySlug } from '@/core/tenant/resolve-tenant';
import { getRestaurantReservationConfig } from '@/modules/reservations/config';
import { getRestaurantSiteContent } from '@/modules/website/demo-content';
import type { DashboardWorkspaceContext } from './types';

export function getDefaultDashboardWorkspaceSlug(): string {
  return getDefaultTenantSlug();
}

/**
 * Resolves the active demonstration business workspace context cleanly.
 * Returns null for unknown, malformed, or unconfigured slugs so future multi-tenant
 * membership queries fail closed without exposing cross-tenant records.
 */
export function resolveDashboardWorkspace(
  slug?: string
): DashboardWorkspaceContext | null {
  const targetSlug = slug ?? getDefaultDashboardWorkspaceSlug();
  if (targetSlug.trim().length === 0) {
    return null;
  }

  const tenant = resolveTenantBySlug(targetSlug);
  const siteContent = getRestaurantSiteContent(targetSlug);
  const reservationConfig = getRestaurantReservationConfig(targetSlug);

  if (!tenant || !siteContent || !reservationConfig) {
    return null;
  }

  return {
    businessSlug: tenant.slug,
    businessName: siteContent.identity.name,
    businessTypeLabel: 'Restaurant & Coffee Bar',
    city: tenant.city,
    neighborhood: siteContent.identity.neighborhood,
    timezone: reservationConfig.timezone,
    timezoneLabel: reservationConfig.timezoneLabel,
    currency: tenant.currency,
    publicSitePath: `/s/${tenant.slug}`,
    isDemonstrationWorkspace: true,
    account: {
      isAuthenticated: false,
      authMode: 'demonstration',
      displayName: 'Demonstration Operator',
      roleLabel: 'Owner Preview (Unauthenticated)',
      intendedRole: 'owner',
      sessionNote:
        'Workspace authentication and RBAC membership checks will be added in Phase 05.',
    },
  };
}
