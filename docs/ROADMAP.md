# BizFlow — Implementation Roadmap

This roadmap breaks delivery into incremental, reviewable phases. Each phase requires explicit approval before starting the next.

## Phase 01: Project Foundation & Product Architecture

- **Status:** Complete.
- **Deliverables:** Workspace inspection, stack evaluation, product definition, technical architecture, visual direction, and planning documentation (`README.md`, `docs/*`).

## Phase 02A: Engineering Foundation

- **Status:** Complete (`1d41c01`).
- **Deliverables:** Local Git initialization, `.gitignore`, Next.js App Router + React + strict TypeScript + Tailwind CSS v4 + ESLint + Prettier + Vitest setup, modular folder structure, scoped CSS design tokens for both interfaces, `.env.example`, minimal route placeholders (`/`, `/s/[slug]`, `/dashboard`, `/login`), and verified build/lint/typecheck/test/audit gates.

## Phase 02B: Professional Design System & Component Foundations

- **Status:** Complete (`f4ddd02`).
- **Deliverables:** Engineering corrections (ESLint `9.39.5` peer compatibility, Vitest native ESM config `vitest.config.mts`, Node `>=22.0.0` LTS alignment, explicit demo tenant registry), semantic design token system (dashboard light + dark foundation, restaurant theme), route-scoped font loading, accessible Radix-backed UI primitives, dashboard & editorial layout foundations, `docs/DESIGN_SYSTEM.md`, and production-guarded `/dev/design-system` preview verified in headless Chromium across `390px`, `768px`, `1024px`, and `1440px`.

## Phase 03A: Premium Restaurant Homepage

- **Status:** Complete (`a3736c8`).
- **Deliverables:** _Saffron & Salt_ brand mark and SVG favicon, structured demonstration content model (`src/modules/website/`), locally stored & documented CC0/CC-BY hospitality photography (`docs/MEDIA_ATTRIBUTION.md`), responsive editorial homepage (`/s/saffron-and-salt`) covering Hero, Our Story, Signature Dishes, Dining Experience, Gallery Preview, Visit & Demo Reservation dialog, and Footer, verified across `320px`–`1920px`.

## Phase 03B: Interactive Digital Menu & Editorial Gallery

- **Status:** Complete (`913bcb5`).
- **Deliverables:** Canonical menu data & query layer (`src/modules/menu/`, 28 items across 6 categories), interactive QR-ready `/s/[slug]/menu` with category tabs, case-insensitive search, AND-combined dietary filters, allergy guidance, URL state sync, and copy-link button; canonical gallery module (`src/modules/gallery/`, 10 images across 4 categories) + `/s/[slug]/gallery` with keyboard-accessible Radix `Dialog` lightbox; public CC attribution page `/s/[slug]/credits`; unified `RestaurantShell` + `noindex` demo metadata + lazy loading below the fold; verified across `320px`–`1920px`.

## Phase 03C: Guest Reservation & Enquiry Flows

- **Status:** Complete (`2c02e00`).
- **Deliverables:** Zod `4.6.7` validation schemas (`src/core/validation/contact.ts`, `src/modules/reservations/`, `src/modules/enquiries/`), restaurant-local `Asia/Kolkata` timezone & schedule availability engine (closed Monday handling, 30-day advance window, 60-minute same-day notice), validated `/s/[slug]/reservations` and `/s/[slug]/contact` experiences with safe ephemeral demonstration submissions, shared navigation/homepage/footer integration, clipboard fallback & contradictory dietary filter refinements, verified across `320px`–`1920px` in headless Chromium.

## Phase 04: Business Management Dashboard (Interface 3)

### Phase 04A: Dashboard Shell & Operational Overview

- **Status:** Complete (`84ce3f8`).
- **Deliverables:** Geometric `BizFlowBrand` SVG mark & scoped dashboard/restaurant favicons, structured dashboard domain module (`src/modules/dashboard/`), persistent desktop/mobile `DashboardShell` + `DashboardAppShell` navigation (`Overview`, `Menu`, `Reservations`, `Enquiries`, `Website`, `Settings`), unauthenticated demonstration overview (`/dashboard`) with live canonical menu metrics and derived synthetic booking/enquiry queues, plus honest Phase `04B`–`04D` preview routes; verified across `320px`–`1920px`.

### Phase 04B: Menu Manager & QR Management _(Current Phase)_

- **Status:** Complete (awaiting review).
- **Deliverables:** Extended `src/modules/menu/` domain layer (`assets.ts`, `management-types.ts`, `validation.ts`, `management.ts`, `qr.ts`), `MenuDemoStateProvider` synchronizing live catalog mutations across `/dashboard`, sidebar badges, `/dashboard/menu` (search/multi-filter/sort, desktop table + responsive cards, create/edit `Sheet` with unsaved-changes guard, inline availability & featured switches, delete confirmation, reset catalog), `/dashboard/menu/categories` (dialog CRUD, duplicate check, visibility switch, reorder, non-empty deletion prevention), and `/dashboard/menu/qr` (local `qr` SVG/PNG generation independently verified via `jsqr`, clipboard fallback, localhost notice, and `@media print` isolated signage); verified across `320px`–`1920px` in headless Chromium.

### Phase 04C: Reservations & Enquiries Management

- Implement full operational reservation queue filtering, status workflows (`pending` → `confirmed`/`rejected`/`cancelled`/`completed`), enquiry inbox triage (`new` → `in_progress`/`resolved`/`archived`), and staff notes on `/dashboard/reservations` and `/dashboard/enquiries`.

### Phase 04D: Website Content Editor & Business Settings

- Implement structured website section editing, gallery curation controls, hospitality opening hours, timezone/booking configuration, and team access UI on `/dashboard/website` and `/dashboard/settings` prior to Phase 05 backend wiring.

## Phase 05: Backend & Functional Integration

- Provision Supabase project, PostgreSQL schema migrations, composite cross-tenant constraints, and Row-Level Security (RLS) policies.
- Implement `@supabase/ssr` authentication (`/login`, protected `/dashboard` routes, RBAC membership checks).
- Wire live data fetching, Zod-validated & rate-limited public submission endpoints, and Supabase Storage media uploads.
- Run full Vitest + Playwright E2E suite against seeded _Saffron & Salt_ data.

## Post-MVP Phases (Future Expansion)

- **Phase 06:** Automated WhatsApp/email notifications for reservation confirmations and enquiry follow-ups.
- **Phase 07:** Custom domain routing, BizFlow public marketing site (Interface 1), Super-Admin console (Interface 4), and subscription/billing management.
- **Phase 08:** AI-powered business automation (enquiry triage, menu copy assistance, demand insights) and expansion to new SMB verticals (cafés, salons, gyms, retail, hotels, manufacturing).
