# BizFlow — Technical Architecture

## 1. Architectural Pattern: Modular Monolith

BizFlow is structured as a **single Next.js (App Router) modular monolith** backed by **Supabase (PostgreSQL, Auth, Storage)**.

- **Why a modular monolith?** It eliminates distributed-system overhead (network hops, separate deployments, service discovery) while enforcing strict internal boundaries between shared platform infrastructure (`src/core`) and business domain modules (`src/modules`).
- **Multi-tenant readiness without overengineering:** Every domain table carries a `business_id` foreign key and PostgreSQL Row-Level Security (RLS) policies, allowing seamless expansion from one demo tenant to hundreds of businesses without re-architecting the data layer.

## 2. Recommended Technology Stack

| Layer      | Choice                           | Verified Version               | Purpose                                                                                                                                                                        |
| :--------- | :------------------------------- | :----------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework  | Next.js (App Router)             | `16.5.0`                       | SSR/RSC, route groups, server actions, image optimization                                                                                                                      |
| UI Runtime | React & TypeScript               | `19.3.1` / `5.9.3`             | Strict-mode typed UI components and server/client boundaries (`typescript@5.9.3` chosen over `7.x` to satisfy `eslint-config-next` & `typescript-eslint` peer bounds `<6.0.0`) |
| Styling    | Tailwind CSS                     | `4.3.5`                        | CSS-first design tokens and utility styling                                                                                                                                    |
| Primitives | Radix UI + CVA + Lucide          | `1.3–2.4` / `0.7.1` / `1.88.0` | Accessible keyboard/focus primitives (custom-styled) & crisp icons                                                                                                             |
| Motion     | CSS Transitions (Phase 02B)      | —                              | Restrained CSS transitions with `prefers-reduced-motion`; `motion` deferred until Phase 03 if needed                                                                           |
| Backend/DB | Supabase (`supabase-js` / `ssr`) | `2.120.0` / `0.12.7`           | Managed PostgreSQL, RLS, Auth, and Media Storage                                                                                                                               |
| Validation | Zod                              | `4.6.7`                        | Shared request, form, and environment schema validation                                                                                                                        |
| QR Code    | `qr` (+ dev `jsqr`)              | `0.7.2` / `1.4.0`              | Local zero-network SVG/PNG QR generation (ECC H, 4-module quiet zone) and test-time decode verification                                                                        |
| Testing    | Vitest & Playwright              | `5.1.2` / `1.65.2`             | Unit/integration tests and end-to-end browser verification                                                                                                                     |
| Hosting    | Vercel + GitHub                  | Node `26.x` / `>=22.0.0`       | Preview deployments, edge routing, CI/CD (excludes EOL Node 20)                                                                                                                |

**Trade-off — `motion` vs `gsap`:** `motion` integrates natively with React 19 state and `AnimatePresence` with a smaller mental model for dashboard micro-interactions and subtle hospitality reveals; GSAP is reserved only if complex timeline scrubbing is ever required.

## 3. Proposed Folder Structure

```text
bizflow/
├── docs/                           # Product, architecture, design, roadmap docs
├── supabase/
│   ├── migrations/                 # Ordered SQL migrations & RLS policies
│   └── seed.sql                    # Saffron & Salt demo tenant seed data
├── src/
│   ├── app/
│   │   ├── (site)/                 # Interface 2: Customer-facing business website
│   │   │   └── s/[slug]/           # Tenant-scoped public routes (home, menu, gallery, reservations, contact, credits)
│   │   ├── (dashboard)/            # Interface 3: Owner/staff workspace
│   │   │   └── dashboard/          # Layout shell + Overview (/dashboard) + interactive Menu/Categories/QR (/menu*) + Phase 04C-04D previews (/reservations, /enquiries, /website, /settings)
│   │   ├── (auth)/                 # Sign-in, sign-out, auth callback routes
│   │   ├── api/                    # Minimal HTTP endpoints (health, webhooks if needed)
│   │   ├── layout.tsx              # Root layout & font/metadata setup
│   │   └── page.tsx                # Root entry (redirects or links to flagship demo)
│   ├── core/                       # Shared platform infrastructure
│   │   ├── auth/                   # Session helpers, RBAC role checks
│   │   ├── db/                     # Supabase server/browser/admin clients
│   │   ├── tenant/                 # Tenant resolution (slug / future host header)
│   │   ├── storage/                # Media upload & public URL helpers
│   │   ├── validation/             # Common Zod schemas (phone, email, contact, sanitization)
│   ├── modules/                    # Domain modules (business logic + queries + schemas)
│   │   ├── business/               # Business profile, hours, branding config
│   │   ├── website/                # Page sections & shared nav builder
│   │   ├── menu/                   # Categories, dishes, dietary tags, filters, repository queries
│   │   ├── gallery/                # Curated photo collection & CC attribution metadata
│   │   ├── reservations/           # Restaurant timezone schedule, Zod validation, status types, demo submit
│   │   ├── enquiries/              # Category metadata, conditional event validation, status types, demo submit
│   │   ├── dashboard/              # Workspace resolver, synthetic queues, derived overview & preview queries
│   │   └── media/                  # Media asset metadata & storage references
│   ├── components/
│   │   ├── ui/                     # Selectively customized shadcn/ui primitives
│   │   ├── site/                   # Hospitality website components
│   │   └── dashboard/              # Dashboard shell, tables, drawers, forms
│   └── lib/                        # Pure utilities (currency formatting, dates, cn)
├── tests/
│   ├── unit/                       # Vitest unit tests
│   └── e2e/                        # Playwright E2E tests
└── package.json
```

## 4. Routing & Multi-Tenant Strategy

- **MVP Routing:** Path-based tenant resolution at `/s/[slug]` (e.g., `/s/saffron-and-salt`, `/s/saffron-and-salt/menu`, `/s/saffron-and-salt/reservations`, `/s/saffron-and-salt/gallery`, `/s/saffron-and-salt/contact`, `/s/saffron-and-salt/credits`). All public demonstration routes set `robots: { index: false, follow: false, nocache: true }` via `s/[slug]/layout.tsx` and route `generateMetadata`. The root `/` cleanly links to the flagship demo and workspace placeholders.
- **Future Custom Domains:** Request interception in Next.js can map incoming `Host` headers (`saffronandsalt.in` or `saffron.bizflow.app`) internally to `/s/[slug]` without changing page components.
- **Dashboard Routing:** Currently `/dashboard` serves the Operational Overview, `/dashboard/menu`, `/dashboard/menu/categories`, and `/dashboard/menu/qr` provide the interactive Phase 04B Menu & QR management workspace, and `/dashboard/reservations`, `/dashboard/enquiries`, `/dashboard/website`, and `/dashboard/settings` serve clearly labeled Phase `04C`–`04D` preview pages wrapped by persistent `src/app/(dashboard)/dashboard/layout.tsx` (`MenuDemoStateProvider` + `DashboardAppShell`). In Phase 05, `/dashboard/*` will resolve authenticated tenant membership from the signed-in user's `business_members` record via `@supabase/ssr`. All dashboard routes apply `robots: { index: false, follow: false, nocache: true }`.

**Trade-off:** Path-based `/s/[slug]` routing avoids wildcard DNS and TLS provisioning during MVP while keeping all URLs and data queries 100% tenant-isolated.

## 5. Data Access & Authentication Strategy

- **Server-First Data Fetching:** React Server Components fetch initial data directly via typed server-side Supabase clients (`@supabase/ssr`), avoiding unnecessary client-side waterfalls.
- **Mutations:** Handled via Next.js Server Actions (or Route Handlers for public JSON endpoints if needed), each validating input with Zod and checking auth/tenant membership before touching the database.
- **Authentication:** Supabase Auth with HTTP-only cookies managed by `@supabase/ssr`.
- **Authorization (RBAC):** `business_members` maps `auth.users(id)` to `businesses(id)` with `role` (`owner`, `manager`, `staff`). Both PostgreSQL RLS policies and server-side guards verify membership before allowing reads/writes on private tables.

## 6. Preliminary Database Entities

All tables reside in PostgreSQL (`public` schema) with `created_at` and `updated_at` timestamps:

| Entity             | Key Columns & Relationships                                                                                                                                                                                                                                   | Access Model                                       |
| :----------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------- |
| `businesses`       | `id (uuid PK)`, `slug (unique)`, `name`, `tagline`, `vertical`, `currency ('INR')`, `timezone ('Asia/Kolkata')`, `phone`, `email`, `address_json`, `hours_json`, `branding_json`, `is_published`                                                              | Public read if `is_published = true`; Member write |
| `business_members` | `id`, `business_id (FK)`, `user_id (FK auth.users)`, `role ('owner'\|'manager'\|'staff')`                                                                                                                                                                     | Member read; Owner manage                          |
| `website_sections` | `id`, `business_id (FK)`, `page_key`, `section_key`, `content_json`, `sort_order`, `is_visible`                                                                                                                                                               | Public read if `is_visible = true`; Member write   |
| `menu_categories`  | `id`, `business_id (FK)`, `name`, `description`, `sort_order`, `is_visible`                                                                                                                                                                                   | Public read if visible; Member write               |
| `menu_items`       | `id`, `business_id (FK)`, `category_id (FK)`, `name`, `description`, `price_paise (int)`, `dietary_tags (text[])`, `is_available`, `is_featured`, `image_url`, `sort_order`                                                                                   | Public read if available/visible; Member write     |
| `reservations`     | `id`, `business_id (FK)`, `reference_code`, `guest_name`, `guest_phone`, `guest_email`, `party_size`, `reservation_date`, `time_slot`, `occasion`, `special_requests`, `status ('pending'\|'confirmed'\|'rejected'\|'cancelled'\|'completed')`, `staff_notes` | Public `INSERT` only; Member read/update           |
| `enquiries`        | `id`, `business_id (FK)`, `reference_code`, `sender_name`, `sender_phone`, `sender_email`, `category`, `event_date`, `approximate_guests`, `subject`, `message`, `status ('new'\|'in_progress'\|'resolved'\|'archived')`, `staff_notes`                       | Public `INSERT` only; Member read/update           |
| `media_assets`     | `id`, `business_id (FK)`, `storage_path`, `public_url`, `alt_text`, `category ('hero'\|'dish'\|'gallery')`, `sort_order`                                                                                                                                      | Public read for published gallery; Member write    |

_Note on Currency:_ Storing `price_paise` as an integer (`₹450` = `45000`) avoids floating-point rounding bugs.

## 7. Security Considerations & Backend Requirements

Future backend implementation (Phase 05) must enforce all of the following:

1. **Dual-Layer Tenant Isolation:** Tenant isolation enforced at both the application layer (server-side tenant context and membership checks) and the database layer via PostgreSQL Row-Level Security (RLS) on every tenant-owned table.
2. **Cross-Tenant Relationship Prevention:** Foreign keys and composite/check constraints must prevent cross-tenant references (e.g., a `menu_items` row cannot reference a `menu_categories` row belonging to a different `business_id`).
3. **Validated, Rate-Limited Public Endpoints:** Public reservations and customer enquiries must be submitted through Zod-validated, rate-limited server endpoints (no direct unvalidated table writes).
4. **No Unrestricted Anonymous Access:** Zero unrestricted anonymous `SELECT`, `UPDATE`, or `DELETE` access to private tables (`reservations`, `enquiries`, `business_members`).
5. **Verified Server-Side Auth:** Server-side authentication and authorization must follow official Supabase SSR (`@supabase/ssr`) guidance, verifying user identity via `supabase.auth.getUser()` rather than trusting unverified session cookies.
6. **Service-Role Key Isolation:** `SUPABASE_SERVICE_ROLE_KEY` must never be exposed to client-side code or `NEXT_PUBLIC_*` environment variables.
7. **Demo Data Isolation:** Demonstration tenant data (_Saffron & Salt_) must remain isolated from real customer tenants via `business_id` scoping and environment/seed separation.
8. **Strict CSP & Headers:** Configured in `next.config.ts` (`poweredByHeader: false`, plus strict CSP headers in Phase 05).

9. **Reservation & Enquiry Architecture (`src/modules/reservations/`, `src/modules/enquiries/`):**
   - **Shared Zod Validation:** `src/core/validation/contact.ts` defines reusable schemas for names (`2–80` chars), Indian `+91`/10-digit and E.164 `+` phone numbers (rejecting repeated single-digit dummy runs like `0000000000`), and optional emails (`guest@example.com`). Both `reservations/schema.ts` (`validateReservationRequest`) and `enquiries/schema.ts` (`validateEnquiryRequest`) validate all fields cleanly in a single pass—including cross-field rules (at least one valid phone or email for enquiries; service window & lead-time verification for reservations) and sanitized URL query parameters (`parseReservationSearchParams`, `parseEnquiryCategoryParam`).
   - **Restaurant Timezone Handling (`Asia/Kolkata`):** `src/modules/reservations/timezone.ts` uses `Intl.DateTimeFormat(..., { timeZone: 'Asia/Kolkata', hourCycle: 'h23' })` and UTC calendar arithmetic to evaluate current date, weekday closures (`Monday` closed for spice roasting), the `30`-day advance booking window, configured seating periods (_Morning Coffee & Tiffin_, _Lunch Dining Room_, _Evening Dining Room_), and `60`-minute same-day lead times independently of visitor browser timezone.
   - **Demonstration Submission Boundaries & Privacy:** `submitDemoReservationRequest` and `submitDemoEnquiryRequest` run strictly locally in memory, returning ephemeral reference IDs (`DEMO-RES-*` / `DEMO-ENQ-*`) and `status: 'demonstration_validated'`. Zero external network requests, zero `localStorage`/`sessionStorage`/cookie/telemetry writes, zero email/SMS delivery, and non-dialable fictional demonstration contacts (`Plot 00`, `+91 80 0000 0000`, `.example` domain) are enforced.
   - **Future Backend Integration Requirements & Remaining Limitations:** Today's implementation is a frontend demonstration workflow rather than live table inventory or persisted booking management. In Phase 05, `submitDemoReservationRequest` and `submitDemoEnquiryRequest` will be replaced with Zod-validated, rate-limited Server Actions / Route Handlers persisting `pending` reservations and `new` enquiries to Supabase PostgreSQL under RLS, followed by staff confirmation workflows in Phase 04 and notification automation in Phase 06.

10. **Dashboard Application Architecture (`src/modules/dashboard/`, `src/components/dashboard/`):**
    - **Workspace Context & Separation (`workspace.ts`, `queries.ts`):** `resolveDashboardWorkspace` validates tenant slugs fail-closed via `resolveTenantBySlug` and attaches an explicit unauthenticated context (`isAuthenticated: false`, `authMode: 'demonstration'`), never pretending a static preview is a real logged-in session. Data queries (`getDashboardOverview`, `getDashboardSectionPreview`) sit cleanly behind server-component boundaries ready to swap for Supabase queries in Phase 05.
    - **Data Sources & Derived Metrics (`demo-data.ts`):** Menu metrics (`28` total items, `26` available, `2` unavailable, `6` visible categories, `7` homepage signatures) are derived directly from `getRestaurantMenu`. Reservation and enquiry counts, upcoming guest totals, and activity items derive cleanly from structured synthetic fixtures (`DEMO-RES-*`, `DEMO-ENQ-*`) whose relative dates follow open dining days in `Asia/Kolkata` (skipping Monday closures). Zero hardcoded duplicate counts and zero fabricated revenue/traffic analytics exist.
    - **Navigation Structure:** Grouped cleanly under _Operations_ (`Overview`, `Menu`, `Reservations`, `Enquiries`) and _Presence & Workspace_ (`Website`, `Settings`), using a sticky `240px` sidebar on `1024px+` and an accessible `Sheet` drawer on tablet/mobile.
    - **Demonstration-Mode Boundaries & Future Auth Requirements:** `/dashboard` carries `noindex, nofollow, nocache` search metadata, which prevents accidental search indexing but is **not** an authentication or authorization mechanism. No real customer PII, phone numbers, emails, or persistent writes belong in dashboard fixtures until Phase 05 enables Supabase Auth (`supabase.auth.getUser()`), `business_members` RBAC, and PostgreSQL RLS policies.

11. **Menu Management & Local QR Generation (`src/modules/menu/`, `MenuDemoStateProvider`):**
    - **Session-Scoped Demonstration State (`menu-demo-state-provider.tsx`):** Mounted inside `(dashboard)/dashboard/layout.tsx`, `MenuDemoStateProvider` uses `React.useReducer` initialized from `cloneRestaurantMenu(initialMenu)` and derives live metrics via shared `buildMenuSummary` without mutating read-only `DEMO_MENU_BY_SLUG` constants or writing `localStorage`, `sessionStorage`, files, or external requests. Thin Client slots in `OperationalOverview` and `DashboardAppShell` keep `/dashboard` Server-first while reflecting live catalog counts across workspace routes. Because edits live in browser memory, `/s/[slug]/menu` remains on canonical seed data until Phase 05 persistence lands.
    - **INR Validation & Catalog Integrity (`validation.ts`, `management.ts`, `assets.ts`):** `parseInrRupeesToPaise` parses decimal strings strictly into integer paise (0–₹25,000, max 2 decimals) without floating-point arithmetic errors. `validateMenuItemInput` and `validateCategoryInput` enforce tenant ownership (`expectedBusinessSlug`), category ownership, dietary compatibility (`areDietaryTagsCompatible`), plain-text length/character bounds, duplicate category name prevention, curated local gallery photography (`ALLOWED_MENU_IMAGES_BY_SLUG`), and non-empty category deletion blocks (`deleteMenuCategoryFromCatalog`).
    - **Local QR Code & Print Signage (`qr.ts`, `qr-manager-workspace.tsx`):** `parseSafePublicBaseUrl` and `buildTenantMenuQrDestination` construct strictly `http:`/`https:` tenant menu URLs (`/s/[slug]/menu`) and detect local preview hosts (`localhost`, `127.0.0.1`, `.local`) to surface an honest customer scan limitation notice. `generateMenuQrArtifacts` generates High (`H`) ECC QR matrices locally with a 4-module white quiet zone into pure SVG (`#FFFFFF` / `#09090B`) and 8-bit grayscale PNG bytes (`Uint8Array`) decoded independently by `jsqr` in Vitest and browser verification. `@media print` and Tailwind `print:hidden` classes isolate the _Saffron & Salt_ hospitality signage card during browser printing.
    - **Future Phase 05 Backend Replacement:** Menu mutations will move into Zod-validated Next.js Server Actions writing `menu_categories` and `menu_items` in Supabase PostgreSQL under `business_members` RBAC/RLS with cache revalidation (`revalidatePath`), updating `/s/[slug]/menu` and `/s/[slug]` live.

## 8. Testing & Deployment Strategy

- **Unit & Integration (`Vitest`):** Test Zod validation schemas, INR price formatting, reservation time-slot rules, and pure domain helpers.
- **End-to-End (`Playwright`):** Verify public menu filtering, reservation/enquiry submission, dashboard authentication guard, and live menu/status updates.
- **Deployment:** GitHub repository with protected `main` branch, Vercel preview deployments per PR, and Supabase migration workflow (`supabase/migrations/`) for reproducible schema changes.
