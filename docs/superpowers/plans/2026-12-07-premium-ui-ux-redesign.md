# Premium UI/UX Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign BizFlow’s implemented dashboard and Saffron & Salt public experience with a deliberate visual system and accessible, purposeful motion.

**Architecture:** Preserve server-rendered data routes and existing domain logic. Add isolated client-side motion wrappers and progressive enhancement around existing interactive surfaces; scope GSAP to public editorial components and Motion to client interaction state.

**Tech Stack:** Next.js App Router, React 19, Tailwind CSS 4, Motion, GSAP, Radix UI, TypeScript.

**Spec:** `docs/CREATIVE_DIRECTION.md`

## Global Constraints

- Preserve menu CRUD, QR generation/downloads, validation, tenant resolution, noindex metadata, and demonstration-state boundaries.
- Respect reduced motion and native keyboard/touch behaviour.
- Do not add persistence, authentication, backend endpoints, or external design assets.
- Keep dashboard and restaurant visual systems clearly distinct.

## Review Focus

- Reduced-motion preference must disable large transform/scroll effects without hiding content.
- Motion wrappers must not cause hydration warnings or convert unrelated server routes to client components.
- Menu/table controls must remain keyboard accessible after layout changes.
- Restaurant mobile layouts must not introduce horizontal scrolling or delay food/price access.
- QR assets must decode to the unchanged tenant-scoped destination.

### Task 1: Establish tokens and reusable motion primitives

**Files:** `src/styles/tokens.css`, `src/components/motion/*`, `package.json`

- [ ] Add only the justified Motion and GSAP dependencies.
- [ ] Define dashboard and restaurant visual/motion tokens and reduced-motion-safe component primitives.
- [ ] Verify typecheck and reduced-motion rendering.

### Task 2: Recompose dashboard navigation and operational overview

**Files:** `src/components/dashboard/dashboard-shell.tsx`, `dashboard-app-shell.tsx`, `operational-overview.tsx`, `overview-menu-live-slots.tsx`

- [ ] Add the Atelier Operations shell, active-route continuity, a deliberate compact/mobile navigation, and asymmetric operational information hierarchy.
- [ ] Preserve all dashboard metrics and preview links.
- [ ] Verify at 320px through 1920px and keyboard navigation.

### Task 3: Elevate menu, categories, and QR workspaces

**Files:** `src/components/dashboard/menu-*.tsx`, `category-manager-workspace.tsx`, `qr-manager-workspace.tsx`

- [ ] Apply refined filtering, list state, drawer, category, and QR/signage compositions with Motion state feedback.
- [ ] Preserve all existing mutations and QR artifact contracts.
- [ ] Run menu and QR tests plus browser CRUD workflow.

### Task 4: Add public editorial motion and compositions

**Files:** `src/components/site/*`, site layouts and public pages as required`

- [ ] Add a scoped GSAP hero/story scene and Motion-enhanced menu/gallery/form state transitions.
- [ ] Preserve image attribution, gallery focus restoration, menu filtering, and form validation.
- [ ] Verify reduced motion, mobile content access, and no console errors.

### Task 5: Document and verify

**Files:** docs, screenshots, browser verification scripts as required

- [ ] Capture before/after renders, run requested quality gates, inspect visual output, and create a local commit.
