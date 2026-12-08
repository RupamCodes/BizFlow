# BizFlow

BizFlow is a modular, multi-tenant business management and web presence platform for small and medium-sized businesses. Its initial focus is restaurants and cafés in India, pairing a bespoke customer-facing hospitality website (_Saffron & Salt_ demo) with an owner-facing operational dashboard.

> **Current Phase:** Phase 04B — Interactive Menu Manager & QR Management (`/dashboard/menu`, `/dashboard/menu/categories`, and `/dashboard/menu/qr` with in-memory workspace state synced across the dashboard shell and Operational Overview, INR integer-paise validation, non-empty category deletion protection, local SVG/PNG QR export, and print-isolated table signage).

## Public & Dashboard Routes (_Saffron & Salt_ Demo)

- `/dashboard` — Operational overview dashboard (live workspace menu counts + synthetic reservation/enquiry queues)
- `/dashboard/menu` — Interactive Menu Manager (search, multi-filter, sort, desktop table + responsive cards, create/edit Sheet, inline availability/featured toggles, delete dialog, catalog reset)
- `/dashboard/menu/categories` — Category Manager (create/edit dialog, visibility switch, up/down reorder, assigned item links, non-empty deletion prevention)
- `/dashboard/menu/qr` — Local Menu QR Code & Print Table Signage (High-ECC SVG & PNG downloads, clipboard fallback, localhost notice, print-isolated signage view)
- `/dashboard/reservations`, `/dashboard/enquiries`, `/dashboard/website`, `/dashboard/settings` — Scheduled Phase `04C`–`04D` destination previews
- `/s/saffron-and-salt` — Editorial homepage (Hero, Story, Signature Dishes, Spaces, Gallery Preview, Visit)
- `/s/saffron-and-salt/menu` — Interactive digital menu (search, sections, dietary filters, URL sync, clipboard fallback)
- `/s/saffron-and-salt/gallery` — Editorial photo gallery with accessible keyboard lightbox
- `/s/saffron-and-salt/reservations` — Table reservation request workflow (`Asia/Kolkata` schedule & Zod validation)
- `/s/saffron-and-salt/contact` — Customer & private event enquiry workflow with fictional contact showcase
- `/s/saffron-and-salt/credits` — Public Creative Commons image attribution and license links

## Documentation

- [Product Definition](docs/PRODUCT.md) — Objectives, target users, MVP scope, functional/non-functional requirements, and demo acceptance criteria.
- [Technical Architecture](docs/ARCHITECTURE.md) — Modular monolith design, folder structure, routing, multi-tenancy, auth, preliminary database schema, security requirements, testing, and deployment strategy.
- [Design Direction](docs/DESIGN_DIRECTION.md) — Brand personality and art direction for the hospitality website (_Saffron & Salt_ demo) and BizFlow dashboard.
- [Design System](docs/DESIGN_SYSTEM.md) — Semantic tokens, typography, spacing, shared UI primitives, layout foundations, and accessibility conventions.
- [Media Attribution](docs/MEDIA_ATTRIBUTION.md) — Sources, creators, dimensions, and Creative Commons licenses for local hospitality photography.
- [Implementation Roadmap](docs/ROADMAP.md) — Incremental, gated delivery phases (`02A` → `02B` → `03A` → `03B` → `03C` → `04A`–`04D` → `05` → post-MVP expansion).

## Tech Stack (Current Phase 04B Baseline)

- **Framework:** Next.js `16.5.0` (App Router) with React `19.3.1` & TypeScript `5.9.3` (strict mode)
- **Validation & QR:** Zod `4.6.7` (shared reservation, enquiry, and menu/category schemas), `qr@0.7.2` (zero-dependency local SVG/PNG QR generator), `jsqr@1.4.0` (dev-only independent QR verification)
- **Styling & UI:** Tailwind CSS `4.3.5` (`@tailwindcss/postcss`), selectively customized Radix UI primitives, `class-variance-authority`, `lucide-react`
- **Tooling:** ESLint `9.39.5`, Prettier `3.10.2`, Vitest `5.1.2`
- **Runtime:** Node.js `>=22.0.0` (tested on Node `v26.4.0` Active LTS; aligns with Vercel supported Node.js `22.x`/`24.x`/`26.x` LTS lines, excluding EOL Node 20)
- **Package Manager:** `npm` (`11.17.0`)

## Local Setup

```bash
npm install             # Install dependencies
npm run dev             # Start local development server (http://localhost:3000)
```

### Environment Variables

Copy `.env.example` to `.env.local` and configure the following:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_APP_URL` | Application base URL (dev: `http://localhost:3000`) |
| `NEXT_PUBLIC_DEFAULT_TENANT_SLUG` | Default tenant identifier |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (optional, Phase 05) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key (optional, Phase 05) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role (server-only, optional, Phase 05) |
| `BIZFLOW_DEPLOYMENT_MODE` | Set to `public-demo` for the demo variant |

**Important:** Never commit `.env.local` or other `.env.*` files with real credentials.

## Scripts

```bash
npm run dev           # Start local development server
npm run build         # Create production build
npm run lint          # Run ESLint
npm run typecheck     # Run TypeScript compiler check
npm run format:check  # Check Prettier formatting
npm test              # Run Vitest unit tests
```

## Deployment

- **Live Demo:** [https://saffron.rupam.dev/](https://saffron.rupam.dev/)
- **Vercel Project:** `bizflow-saffron-demo` (auto-connected to `RupamCodes/BizFlow`)
- **Repository:** [RupamCodes/BizFlow](https://github.com/RupamCodes/BizFlow) (Private)

### Current Demonstration Limitations

This public demo operates in `public-demo` deployment mode with:
- Read-only Supabase integration (Phase 05 pending)
- No user authentication
- Synthetic/mock data for reservations and enquiries
- Pre-configured tenant: `saffron-and-salt`

### Development Roadmap

- **Phase 05:** Backend Integration (Supabase database, API routes, authentication)
- **Post-MVP:** AI-powered automation features

---

*Note: This repository contains proprietary commercial code. The source is private and not for general distribution.*
