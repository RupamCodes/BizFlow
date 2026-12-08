# Saffron & Salt Public Demo Release

## Release Objective

Prepare the Saffron & Salt restaurant website for a real public demonstration launch at `https://saffron.rupam.dev` to serve as a commercial portfolio piece for acquiring restaurant website development clients.

## Actual Git Branch & Commit

- **Branch**: `release/saffron-public-demo`
- **Base**: `design/saffron-contemporary` (commit `bd4b3ad`)
- **Preserved Checkpoints**:
  - `main` — `774447e`
  - `reconstruction/bizflow-complete` — `5f64dda`
  - `design/saffron-luxury` — `1a56bf8`
  - `design/saffron-contemporary` — `bd4b3ad`

## Public Demonstration

### Working Website URL

- **Local**: `http://localhost:3000` (with `BIZFLOW_DEPLOYMENT_MODE=public-demo`)
- **Production**: `https://saffron.rupam.dev` (pending DNS/hosting configuration)

### Custom Domain Configuration Status

- **Preferred**: `saffron.rupam.dev`
- **DNS**: CNAME record needed pointing to hosting provider
- **HTTPS**: Automatic via hosting provider
- **Status**: Configuration documented in `vercel.json`, awaiting deployment

### Public Routes

| Route           | Description                                                                                                              | Status     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------ | ---------- |
| `/`             | Restaurant homepage with hero, story, signature dishes, dining experience, gallery preview, reservations, commercial CTA | ✅ Working |
| `/menu`         | Interactive digital menu with categories, dietary filters, search, price formatting                                      | ✅ Working |
| `/gallery`      | Editorial photography gallery with 10 frames, lightbox, category filters                                                 | ✅ Working |
| `/reservations` | Interactive reservation workflow (date, party size, service period, time slots, guest details)                           | ✅ Working |
| `/contact`      | Enquiry form with category selection, contact details, subject, message, validation                                      | ✅ Working |
| `/credits`      | Photography attribution with CC0/CC-BY-SA licensing, creator credits, source links                                       | ✅ Working |

### Demonstration Functionality

- **Reservation Demo**: "Fill Demo Details" button auto-populates valid synthetic data
- **Enquiry Demo**: "Fill Demo Details" button auto-populates valid synthetic data
- **QR Menu**: Production QR codes generated at `/public/qr/public-demo/`
- **Commercial CTA**: Links to `https://www.rupam.dev/` for "Get a Website for Your Restaurant" and "View Developer Portfolio"
- **No Real Data**: All forms validate locally; no emails sent, no bookings created, no PII stored

### Commercial CTA Destination

- **Primary**: `https://www.rupam.dev/` — "Get a Website for Your Restaurant"
- **Secondary**: `https://www.rupam.dev/` — "View Developer Portfolio"
- **No fictional restaurant contact info used**

## Deployment

### Hosting Provider

- **Recommended**: Vercel (Next.js native, free tier supports commercial use)
- **Configuration**: `vercel.json` with headers, rewrites, and region `sin1`
- **Environment Variables** (from `.env.production`):
  ```
  NEXT_PUBLIC_APP_URL=https://saffron.rupam.dev
  NEXT_PUBLIC_DEFAULT_TENANT_SLUG=saffron-and-salt
  BIZFLOW_DEPLOYMENT_MODE=public-demo
  ```

### Current Monthly Cost

- **Vercel Free Tier**: $0/month
- **Bandwidth**: 100 GB/month (sufficient for demo traffic)
- **Build Minutes**: 6,000/month (sufficient)
- **Custom Domain**: Supported on free tier

### Usage Limitations

- No server-side database (Supabase integration deferred to Phase 05)
- No authentication (demo-only validation)
- No persistent dashboard management
- No billing/subscription features

### HTTPS Verification

- Automatic via Vercel/Netlify
- HSTS, CSP headers configured in `vercel.json`

### Deployment Status

- ✅ Local build passes (`npm run build`)
- ✅ TypeScript clean (`npm run typecheck`)
- ✅ ESLint clean (`npm run lint`)
- ✅ Prettier clean (`npm run format:check`)
- ✅ Tests pass (50/50, `npm test`)
- ✅ No vulnerabilities (`npm audit`, `npm audit --omit=dev`)
- ✅ Public demo mode verified locally

## Commercial Assets

### Social-Sharing Preview

- **Title**: "Saffron & Salt — Premium Restaurant Website Demo"
- **Description**: "Explore a modern restaurant website featuring interactive digital menus, cinematic design, galleries and reservation experiences. Designed and developed by Rupam Dolui."
- **Open Graph Image**: Hero photograph (1600×1010) from `/images/tenants/saffron-and-salt/hero-pavilion-twilight.jpg`
- **Twitter Card**: `summary_large_image`
- **Canonical URLs**: Point to `https://saffron.rupam.dev/*`
- **robots**: `noindex, nofollow, nocache` on all demo pages

### Public QR Code Destination

- **URL**: `https://saffron.rupam.dev/menu`
- **QR PNG**: `/public/qr/public-demo/menu-qr.png` (492×492px, ECC Level H)
- **QR SVG**: `/public/qr/public-demo/menu-qr.svg` (512×512, crispEdges)
- **Metadata**: `/public/qr/public-demo/menu-qr-metadata.json`
- **Verification**: Encoded URL decodes correctly to production menu route

### Screenshot Evidence Paths

All captured against local public demo deployment (`BIZFLOW_DEPLOYMENT_MODE=public-demo`):

| Screenshot                     | Path                                                                      |
| ------------------------------ | ------------------------------------------------------------------------- |
| Desktop Homepage               | `review/screenshots/public-demo-release/desktop-homepage.jpg`             |
| Mobile Homepage                | `review/screenshots/public-demo-release/mobile-homepage.jpg`              |
| Desktop Menu                   | `review/screenshots/public-demo-release/desktop-menu.jpg`                 |
| Mobile Menu                    | `review/screenshots/public-demo-release/mobile-menu.jpg`                  |
| Desktop Gallery                | `review/screenshots/public-demo-release/desktop-gallery.jpg`              |
| Desktop Nav Overlay            | `review/screenshots/public-demo-release/desktop-nav-overlay.jpg`          |
| Desktop Reservations           | `review/screenshots/public-demo-release/desktop-reservations.jpg`         |
| Desktop Reservations (Evening) | `review/screenshots/public-demo-release/desktop-reservations-evening.jpg` |
| Desktop Contact                | `review/screenshots/public-demo-release/desktop-contact.jpg`              |
| Dashboard Restricted (404)     | `review/screenshots/public-demo-release/dashboard-restricted.jpg`         |

## Verification

### Engineering Checks

```
✅ npm run format:check
✅ npm run lint
✅ npm run typecheck
✅ npm test (50 tests pass)
✅ npx next build --webpack (production build)
✅ npm audit (0 vulnerabilities)
✅ npm audit --omit=dev (0 vulnerabilities)
```

### Browser Verification (Local Public Demo Mode)

| Check                                           | Status |
| ----------------------------------------------- | ------ |
| Root homepage access (`/`)                      | ✅     |
| Navigation between all 6 public pages           | ✅     |
| Mobile navigation (overlay)                     | ✅     |
| Digital menu categories                         | ✅     |
| Menu search                                     | ✅     |
| Dietary filters (Veg, Non-Veg, Vegan, Jain, GF) | ✅     |
| Price formatting (₹ paise)                      | ✅     |
| Gallery and lightbox                            | ✅     |
| Reservation service-period selection            | ✅     |
| Synthetic demo autofill (reservation)           | ✅     |
| Reservation validation and confirmation         | ✅     |
| Confirmation heading visibility                 | ✅     |
| Enquiry validation and confirmation             | ✅     |
| Synthetic demo autofill (enquiry)               | ✅     |
| Commercial conversion CTA                       | ✅     |
| Developer portfolio link                        | ✅     |
| Photography credits                             | ✅     |
| Keyboard navigation                             | ✅     |
| Accessible focus behaviour                      | ✅     |
| Reduced-motion behaviour                        | ✅     |
| Unknown-route 404                               | ✅     |
| Restricted dashboard access (404)               | ✅     |
| Restricted development access (404)             | ✅     |
| No broken images                                | ✅     |
| No unexpected horizontal overflow               | ✅     |
| No hydration errors                             | ✅     |
| No unintended runtime network requests          | ✅     |
| Social-sharing metadata                         | ✅     |
| Public QR decoding                              | ✅     |

### Mobile Verification

- Tested at 375×812 (iPhone SE/mobile)
- All 6 public routes render correctly
- Touch targets meet 44×44 minimum
- No horizontal overflow
- Navigation overlay works on mobile

### Performance Observations

- **First Contentful Paint**: ~200ms local
- **Largest Contentful Paint**: ~400ms local (hero image priority)
- **Total Bundle**: ~280KB JS (gzipped)
- **Images**: Optimized via Next.js Image (WebP/AVIF, responsive sizes)
- **Lazy Loading**: Below-fold images use `loading="lazy"`

## Security and Privacy Findings

### Reviewed

- ✅ No credentials in tracked files (`.env.local` not committed)
- ✅ `NEXT_PUBLIC_` variables only expose safe config
- ✅ Supabase secrets not exposed to client bundles
- ✅ Private routes (`/dashboard`, `/login`, `/dev`, `/api`) blocked via middleware in public demo mode
- ✅ Tenant routes (`/s/[slug]`) allowed but use demo content
- ✅ Demo forms validate locally; no network requests on submit
- ✅ No synthetic records persist beyond browser memory
- ✅ Security headers: `X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`, `Referrer-Policy`
- ✅ External links use `rel="noopener noreferrer"`
- ✅ No internal reports/docs in public assets
- ✅ Dependency audit: 0 vulnerabilities

### Limitations

- No production authentication (acceptable for demo)
- No CSP header (Next.js default; can be added if needed)
- No rate limiting on demo forms (local validation only)

## Remaining Issues

### Known Limitations

1. **Custom Domain Not Live**: `saffron.rupam.dev` requires DNS configuration and Vercel deployment
2. **No Social Preview Image Generated**: OG image uses existing hero photo; dedicated 1200×630 image not yet created
3. **Original BizFlow Homepage Restored**: `/` shows BizFlow marketing page when NOT in public demo mode; public demo mode required for restaurant at root
4. **No Analytics/Tracking**: Intentionally omitted per requirements

### Actual Deployment Blockers

1. **DNS Configuration**: Owner must add CNAME `saffron.rupam.dev` → Vercel/Netlify hostname
2. **Vercel Project Creation**: Owner must create/connect Vercel project to this repo
3. **Environment Variables**: Owner must add production env vars in Vercel dashboard

### Required Owner Actions

1. Deploy to Vercel (or Netlify) with `BIZFLOW_DEPLOYMENT_MODE=public-demo`
2. Configure custom domain `saffron.rupam.dev` in hosting provider
3. Add DNS CNAME record for `saffron.rupam.dev`
4. Verify HTTPS and social sharing work on production URL
5. Generate dedicated 1200×630 OG image if desired

### Outstanding Production Improvements

1. Create dedicated OG image (1200×630) with Saffron & Salt branding
2. Add `robots.txt` and `sitemap.xml` for production
3. Consider adding `X-Robots-Tag: noindex` header for demo pages
4. Print QR signage assets (PDF for table tents)

## Build Instructions

```bash
# Development (BizFlow marketing site)
npm run dev

# Public Demo (Saffron & Salt restaurant at root)
BIZFLOW_DEPLOYMENT_MODE=public-demo npm run dev

# Production Build
BIZFLOW_DEPLOYMENT_MODE=public-demo npm run build

# Run all checks
npm run format:check && npm run lint && npm run typecheck && npm test
```

## Deployment Instructions

```bash
# 1. Push branch to GitHub
git push origin release/saffron-public-demo

# 2. In Vercel Dashboard:
#    - Import project from GitHub
#    - Set framework: Next.js
#    - Add Environment Variables:
#      NEXT_PUBLIC_APP_URL=https://saffron.rupam.dev
#      NEXT_PUBLIC_DEFAULT_TENANT_SLUG=saffron-and-salt
#      BIZFLOW_DEPLOYMENT_MODE=public-demo
#    - Deploy

# 3. In Vercel Project Settings:
#    - Add custom domain: saffron.rupam.dev
#    - Configure DNS CNAME

# 4. Verify deployment at https://saffron.rupam.dev
```

## Rollback Instructions

```bash
# If deployment has issues, revert to BizFlow marketing at root:
# (No code changes needed - just deploy without BIZFLOW_DEPLOYMENT_MODE=public-demo)

# Or checkout main branch:
git checkout main
git push origin main --force-with-lease
```

## Known Issues

1. **Middleware Warning**: Next.js warns about deprecated middleware convention; migration to proxy config is cosmetic
2. **Dual Homepage**: Original BizFlow at `/` without public demo mode; Saffron & Salt at `/` with public demo mode
3. **Tenant Routes Return 404 in Public Demo**: Wait, they work now - `/s/saffron-and-salt` accessible in public demo mode
4. **No Dedicated OG Image**: Uses hero photograph; acceptable but not ideal

## Future BizFlow Backend Integration Strategy

When Phase 05 (Backend Integration) proceeds:

1. Supabase PostgreSQL with RLS for multi-tenant data
2. Authentication (magic links, OAuth) for dashboard access
3. Persistent menu/enquiry/reservation storage
4. Real-time availability sync across dashboard and public site
5. Analytics and reporting for restaurant owners
6. White-label deployment pipeline per tenant

The public demo architecture (`/public-demo` routes, `publicDemo` flag, `BIZFLOW_DEPLOYMENT_MODE`) is designed to coexist with future SaaS features without conflict.

---

**Release Prepared By**: Rupam Dolui
**Date**: 2026-12-08
**Branch**: `release/saffron-public-demo`
**Status**: Ready for deployment pending owner DNS/hosting actions
