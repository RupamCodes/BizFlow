# BizFlow

BizFlow is a modular, multi-tenant business management and web presence platform for small and medium-sized businesses. Its initial focus is restaurants and cafés in India, pairing a bespoke customer-facing hospitality website (_Saffron & Salt_ demo) with an owner-facing operational dashboard.

> **Current Phase:** Phase 03C — Guest Reservation & Enquiry Experiences (`/s/saffron-and-salt/reservations` & `/s/saffron-and-salt/contact` backed by Zod `4.6.7` schemas, `Asia/Kolkata` timezone rules, demonstration confirmation workflows, shared navigation, and full public restaurant site integration).

## Public Restaurant Routes (_Saffron & Salt_ Demo)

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
- [Implementation Roadmap](docs/ROADMAP.md) — Incremental, gated delivery phases (`02A` → `02B` → `03A` → `03B` → `03C` → `04` → `05` → post-MVP expansion).

## Tech Stack (Current Phase 03C Baseline)

- **Framework:** Next.js `16.5.0` (App Router) with React `19.3.1` & TypeScript `5.9.3` (strict mode)
- **Validation:** Zod `4.6.7` (shared reservation, enquiry, and contact schemas)
- **Styling & UI:** Tailwind CSS `4.3.5` (`@tailwindcss/postcss`), selectively customized Radix UI primitives, `class-variance-authority`, `lucide-react`
- **Tooling:** ESLint `9.39.5`, Prettier `3.10.2`, Vitest `5.1.2`
- **Runtime:** Node.js `>=22.0.0` (tested on Node `v26.4.0` Active LTS; aligns with Vercel supported Node.js `22.x`/`24.x`/`26.x` LTS lines, excluding EOL Node 20)
- **Package Manager:** `npm` (`11.17.0`)

## Scripts

```bash
npm run dev           # Start local development server
npm run build         # Create production build
npm run lint          # Run ESLint
npm run typecheck     # Run TypeScript compiler check
npm run format:check  # Check Prettier formatting
npm test              # Run Vitest unit tests
```
