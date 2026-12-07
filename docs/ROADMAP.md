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

## Phase 03A: Premium Restaurant Homepage _(Current Phase)_

- **Status:** Complete (awaiting review).
- **Deliverables:** _Saffron & Salt_ brand mark and SVG favicon, structured demonstration content model (`src/modules/website/`), locally stored & documented CC0/CC-BY hospitality photography (`docs/MEDIA_ATTRIBUTION.md`), responsive editorial homepage (`/s/saffron-and-salt`) covering Hero, Our Story, Signature Dishes, Dining Experience, Gallery Preview, Visit & Demo Reservation dialog, and Footer, verified across `320px`–`1920px`.

## Phase 03B: Interactive Digital Menu, Gallery & Guest Submissions

- Implement dedicated `/s/[slug]/menu` with category and dietary filters.
- Implement `/s/[slug]/gallery` curated photography collection.
- Implement validated reservation request and customer enquiry UI flows.

## Phase 04: Business Management Dashboard (Interface 3)

- Build `/dashboard` operational workspace shell, Overview queues, Menu Manager, Reservations Manager, Enquiries Manager, and Website Content & Settings UI.

## Phase 05: Backend & Functional Integration

- Provision Supabase project, PostgreSQL schema migrations, composite cross-tenant constraints, and Row-Level Security (RLS) policies.
- Implement `@supabase/ssr` authentication (`/login`, protected `/dashboard` routes, RBAC membership checks).
- Wire live data fetching, Zod-validated & rate-limited public submission endpoints, and Supabase Storage media uploads.
- Run full Vitest + Playwright E2E suite against seeded _Saffron & Salt_ data.

## Post-MVP Phases (Future Expansion)

- **Phase 06:** Automated WhatsApp/email notifications for reservation confirmations and enquiry follow-ups.
- **Phase 07:** Custom domain routing, BizFlow public marketing site (Interface 1), Super-Admin console (Interface 4), and subscription/billing management.
- **Phase 08:** AI-powered business automation (enquiry triage, menu copy assistance, demand insights) and expansion to new SMB verticals (cafés, salons, gyms, retail, hotels, manufacturing).
