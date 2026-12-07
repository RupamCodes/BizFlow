# BizFlow — Implementation Roadmap

This roadmap breaks delivery into incremental, reviewable phases. Each phase requires explicit approval before starting the next.

## Phase 01: Project Foundation & Product Architecture

- **Status:** Complete.
- **Deliverables:** Workspace inspection, stack evaluation, product definition, technical architecture, visual direction, and planning documentation (`README.md`, `docs/*`).

## Phase 02A: Engineering Foundation _(Current Phase)_

- **Status:** Complete (awaiting review).
- **Deliverables:** Local Git initialization, `.gitignore`, Next.js App Router + React + strict TypeScript + Tailwind CSS v4 + ESLint + Prettier + Vitest setup, modular folder structure, scoped CSS design tokens for both interfaces, `.env.example`, minimal route placeholders (`/`, `/s/[slug]`, `/dashboard`, `/login`), and verified build/lint/typecheck/test/audit gates.

## Phase 02B: Professional Design System & Component Foundations

- Selectively install and customize `shadcn/ui` primitives and `lucide-react` iconography.
- Build reusable, WCAG 2.2 AA accessible UI primitives for both themes (`[data-theme="restaurant"]` and `[data-theme="dashboard"]`).
- Establish layout shells, typography scales, form controls, table/drawer primitives, and motion presets (`motion`) without business logic yet.

## Phase 03: Customer-Facing Restaurant Website (Interface 2)

- Build `/s/[slug]` editorial navigation, footer, and responsive hospitality layout.
- Implement Home / Brand Story, Interactive Digital Menu (category & dietary filtering, `₹` formatting), Gallery, Reservation Request form, and Contact & Enquiries form using structured demo data.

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
