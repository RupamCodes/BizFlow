# BizFlow — Design Direction

## 1. Design Philosophy

BizFlow serves two distinct audiences that require **two intentional, non-generic visual identities**:

1. **Business Website (_Saffron & Salt_ Demo):** An editorial hospitality experience—warm, tactile, unhurried, and appetizing.
2. **Business Dashboard (BizFlow Workspace):** A precision operational tool—crisp, calm, keyboard-friendly, and information-dense without clutter.

**Explicitly Avoided:**

- Purple/blue AI gradients, neon accents, or excessive glassmorphism.
- Overly rounded pill-shaped cards or repetitive uniform card grids.
- Generic illustrations, fake testimonials, or fabricated KPI charts.
- Unstyled default component-library aesthetics.

---

## 2. Interface 2: Restaurant Website (_Saffron & Salt_)

- **Brand Personality:** Contemporary Indian dining room & specialty filter-coffee bar. Grounded, warm, artisanal, and confident.
- **Color Palette Direction:**
  - **Canvas (Alabaster / Warm Parchment):** `#FAF8F5`
  - **Elevated Surface (Stone):** `#F2EDE6`
  - **Primary Ink (Espresso Charcoal):** `#1C1917`
  - **Secondary Ink (Warm Taupe):** `#57534E`
  - **Primary Accent (Terracotta / Roasted Chilli):** `#B44C2E`
  - **Secondary Accent (Cardamom Sage):** `#4A5D4E`
  - **Hairline Borders:** `#E6E0D8`
- **Typography:**
  - **Display / Headings:** Editorial high-contrast serif (`Cormorant Garamond` or `Instrument Serif`) with tight tracking (`-0.02em`).
  - **Body / UI:** Clean humanist sans (`Plus Jakarta Sans` or `DM Sans`) for menu descriptions and forms.
  - **Prices & Hours:** `tabular-nums` for aligned `₹` columns.
- **Art Direction & Layout:**
  - Asymmetric editorial compositions (split hero with full-bleed culinary photography and offset typography, rather than centered overlay-on-stock-photo banners).
  - Menu layout structured like a refined print menu—two-column editorial lists with hairline dividers, subtle dietary indicators (`V`, `VG`, `J`, `GF`), and zero boxy card clutter.
  - Sharp/subtle border radii (`2px`–`4px`) to reinforce print and architectural craft.

---

## 3. Interface 3: BizFlow Business Dashboard

- **Brand Personality:** Calm, precise, trustworthy SaaS craftsmanship (inspired by the clarity of Linear, Stripe, Raycast, and Vercel without copying any of them).
- **Color Palette Direction:**
  - **App Canvas:** `#FAFAFA` (crisp studio off-white)
  - **Sidebar / Elevated Surface:** `#FFFFFF`
  - **Primary Ink:** `#09090B`
  - **Muted Ink:** `#52525B`
  - **Hairline Borders:** `#E4E4E7`
  - **Operational Accent (Deep Forest Teal):** `#0F766E` (for primary actions and active states)
  - **Semantic Statuses:** Muted, accessible badges (`Pending` amber `#B45309`, `Confirmed` emerald `#15803D`, `Declined/Cancelled` neutral/crimson `#B91C1C`).
- **Typography:**
  - **UI & Headings:** `Inter` with tight heading tracking and clear size/weight hierarchy.
  - **Identifiers & Metrics:** `Geist Mono` or `JetBrains Mono` with `tabular-nums` for booking reference codes, timestamps, and `₹` amounts.
- **Dashboard Visual Hierarchy:**
  - Fixed, compact left navigation rail (`Overview`, `Reservations`, `Enquiries`, `Menu`, `Website`, `Settings`) + clean top context bar showing the active business name and a direct **"View Live Site ↗"** link.
  - Master-detail or slide-over drawer patterns for inspecting reservation/enquiry details and editing menu items without losing table context.
  - `6px`–`8px` functional border radius; `1px` hairline borders instead of heavy drop shadows.

---

## 4. Motion, Accessibility & Responsiveness

- **Motion Principles:** Purposeful and restrained.
  - Restaurant site: subtle vertical reveal (`12px`, `400ms`, `cubic-bezier(0.22, 1, 0.36, 1)`) on initial scroll and smooth category-tab transitions.
  - Dashboard: crisp `150ms` state transitions for drawers, status updates, and inline toggles.
  - Always respect `prefers-reduced-motion: reduce`.
- **Accessibility (WCAG 2.1 AA):**
  - Minimum `4.5:1` contrast for body text, `3:1` for large text and UI controls.
  - Full keyboard navigation, visible `:focus-visible` rings, semantic landmarks (`<nav>`, `<main>`, `<header>`), and explicit `<label>` associations on all reservation, enquiry, and menu forms.
- **Responsive Design Strategy:**
  - **Mobile-first** for the restaurant website (since >75% of Indian restaurant discovery happens on mobile): sticky compact header, thumb-friendly category filter bar, single-column readable menu, and frictionless reservation form.
  - **Desktop-first with clean tablet/mobile adaptation** for the dashboard: collapsible navigation drawer below `1024px` and horizontally scrollable or stacked data rows on small screens.
