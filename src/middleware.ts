import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const isPublicDemo = process.env.BIZFLOW_DEPLOYMENT_MODE === 'public-demo';

// Routes that should be blocked in public demo mode
const RESTRICTED_PATHS = ['/dashboard', '/dashboard/', '/login', '/dev', '/dev/', '/api'];

// Routes allowed in public demo mode (both public demo and original tenant routes)
const PUBLIC_DEMO_ALLOWED = [
  '/',
  '/menu',
  '/gallery',
  '/reservations',
  '/contact',
  '/credits',
  '/s', // Allow all tenant routes
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // In public demo mode, restrict access to internal routes
  if (isPublicDemo) {
    // Check if the path is a restricted path
    const isRestricted = RESTRICTED_PATHS.some((restricted) => {
      if (restricted.endsWith('/')) {
        return pathname === restricted.slice(0, -1) || pathname.startsWith(restricted);
      }
      return pathname === restricted || pathname.startsWith(restricted + '/');
    });

    if (isRestricted) {
      // Return 404 for restricted routes in public demo mode
      return new NextResponse(null, { status: 404 });
    }

    // Check if the path is allowed in public demo mode
    const isAllowed = PUBLIC_DEMO_ALLOWED.some((allowed) => {
      if (allowed === '/') {
        return pathname === '/';
      }
      return pathname === allowed || pathname.startsWith(allowed + '/');
    });

    // Also allow static assets, images, and next.js internals
    const isStaticAsset =
      pathname.startsWith('/_next/') ||
      pathname.startsWith('/images/') ||
      pathname.startsWith('/fonts/') ||
      pathname.startsWith('/favicon') ||
      pathname.startsWith('/robots.txt') ||
      pathname.startsWith('/sitemap');

    if (!isAllowed && !isStaticAsset) {
      // Return 404 for unknown routes in public demo mode
      return new NextResponse(null, { status: 404 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.svg$|.*\\.webp$).*)',
  ],
};
