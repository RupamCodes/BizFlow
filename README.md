# BizFlow

BizFlow is a modular, multi-tenant business management and web presence platform for small and medium-sized businesses. Its initial focus is restaurants and cafés in India, pairing a bespoke customer-facing hospitality website (_Saffron & Salt_ demo) with an owner-facing operational dashboard.

> **Current Phase:** Phase 02A — Engineering Foundation (repository initialized, Next.js + strict TypeScript + Tailwind CSS v4 + quality tooling + scoped design tokens + minimal route placeholders).

## Documentation

- [Product Definition](docs/PRODUCT.md) — Objectives, target users, MVP scope, functional/non-functional requirements, and demo acceptance criteria.
- [Technical Architecture](docs/ARCHITECTURE.md) — Modular monolith design, folder structure, routing, multi-tenancy, auth, preliminary database schema, security requirements, testing, and deployment strategy.
- [Design Direction](docs/DESIGN_DIRECTION.md) — Distinct visual identities for the hospitality website (_Saffron & Salt_ demo) and the BizFlow dashboard, typography, color palettes, motion, accessibility, and responsiveness.
- [Implementation Roadmap](docs/ROADMAP.md) — Incremental, gated delivery phases (`02A` → `02B` → `03` → `04` → `05` → post-MVP expansion).

## Tech Stack (Phase 02A Baseline)

- **Framework:** Next.js `16.5.0` (App Router) with React `19.3.1` & TypeScript `5.9.3` (strict mode)
- **Styling:** Tailwind CSS `4.3.5` (`@tailwindcss/postcss`) with scoped CSS design tokens
- **Tooling:** ESLint, Prettier, Vitest `5.1.2`
- **Package Manager:** `npm` (Node.js `>=20.9.0`; tested locally on Node `v26.4.0`)

## Scripts

```bash
npm run dev           # Start local development server
npm run build         # Create production build
npm run lint          # Run ESLint
npm run typecheck     # Run TypeScript compiler check
npm run format:check  # Check Prettier formatting
npm test              # Run Vitest unit tests
```
