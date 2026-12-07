# BizFlow — Product Definition

## 1. Product Objectives

BizFlow enables independent hospitality businesses—starting with restaurants and cafés in India—to launch a high-craft customer-facing website and manage daily digital operations from a single, cohesive platform.

**Immediate Commercial Objective:**
Deliver a commercially convincing, end-to-end restaurant demo (_Saffron & Salt_, a contemporary Indian dining room and café) that demonstrates live website content updates, digital menu management, table reservation handling, and customer enquiry workflows to prospective paying clients.

**Long-Term Platform Objective:**
Grow into a multi-tenant SaaS platform supporting onboarding, custom domains, AI-assisted operations, and vertical expansion (salons, gyms, retail, hotels, manufacturing).

## 2. Target Users

| Persona                              | Role                           | Primary Goals                                                                                                                                        |
| :----------------------------------- | :----------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Restaurant Owner / Founder**       | Primary buyer & decision-maker | Present an upscale brand online, update menus/prices instantly without a developer, and capture direct reservations & private-dining leads.          |
| **Floor Manager / Host**             | Daily operator (staff)         | Review incoming reservation requests, confirm/decline bookings, manage enquiry follow-ups, and toggle sold-out dishes.                               |
| **Diner / Guest**                    | End customer                   | Browse an inviting menu (with INR pricing & dietary filters), check hours/location, request a table reservation, or submit a catering/event enquiry. |
| **BizFlow Super-Admin** _(Post-MVP)_ | Platform operator              | Provision new tenant workspaces, manage plans/subscriptions, and monitor platform health.                                                            |

## 3. Core User Journeys

### A. Diner — Discover & Book

1. Lands on the restaurant website (`Saffron & Salt`), experiencing editorial storytelling, curated photography, hours, and location.
2. Navigates to the **Menu**, filters by category (e.g., _Small Plates_, _Mains_, _Filter Coffee & Chai_) or dietary preference (_Veg_, _Vegan_, _Jain-friendly_, _Gluten-free_), and views transparent `₹` pricing.
3. Submits a **Table Reservation Request** (date, time slot, party size, guest name, phone/email, dietary/seating notes) and receives an immediate reference confirmation.
4. Submits a **Private Dining / General Enquiry** for group bookings or catering.

### B. Restaurant Owner / Manager — Operate & Publish

1. Signs into the **BizFlow Business Dashboard** via authenticated session.
2. Reviews today's **Overview**: pending reservations, new enquiries, and active menu count.
3. Opens **Menu Management**: adds a seasonal dish, updates a price, toggles `is_available` (86'd item), or reorders categories—changes reflect immediately on the public restaurant site.
4. Opens **Reservations & Enquiries**: filters by status (`pending`, `confirmed`, `rejected`, `cancelled`, `completed` for reservations; `new`, `in_progress`, `resolved`, `archived` for enquiries), updates statuses, and records internal staff notes.
5. Opens **Website Content & Branding**: edits hero copy, about story, opening hours, contact details, or swaps curated gallery images.

## 4. Initial MVP Scope (Prioritizing Interfaces 2 & 3)

1. **Business Website (Interface 2):**
   - Home / Brand Story page (hero, culinary philosophy, featured dishes, hours & location).
   - Interactive Digital Menu page (categories, dietary tags, availability indicators, `₹` formatting).
   - Gallery page (`/s/[slug]/gallery`, curated photography with lightbox & public `/credits` CC attribution).
   - Reservations page (`/s/[slug]/reservations`, validated `Asia/Kolkata` request form with ephemeral demonstration confirmation; live host confirmation arrives in Phase 04/05).
   - Contact & Enquiries page (`/s/[slug]/contact`, validated enquiry form with conditional private-dining event fields, fictional contact details, and opening hours—without fabricated Google Maps embeds).
2. **Business Dashboard (Interface 3):**
   - Authentication (email/password or magic link sign-in, protected routes — deferred until Phase 05; currently `/dashboard` operates as an unauthenticated demonstration workspace).
   - Operational Overview workspace (`/dashboard`, derived canonical menu metrics paired with synthetic queues for pending reservations, recent enquiry previews, website surface status, and derived activity—no fabricated revenue/sales charts).
   - Menu & QR Manager (`/dashboard/menu`, `/dashboard/menu/categories`, `/dashboard/menu/qr` — interactive in-memory workspace menu CRUD, category ordering/safeguards, local SVG/PNG QR export, and print-only table signage; public `/s/[slug]/menu` remains on the canonical catalog snapshot until backend persistence ships in Phase 05).
   - Reservations Manager (`/dashboard/reservations`, Phase 04C preview).
   - Enquiries Manager (`/dashboard/enquiries`, Phase 04C preview).
   - Website Content & Settings (`/dashboard/website` & `/dashboard/settings`, Phase 04D previews).

## 5. Functional Requirements

- **FR-1 Multi-Tenant Foundation:** Every business record, menu item, reservation, enquiry, and media asset is scoped to a `business_id`.
- **FR-2 Live Content Sync:** Edits to menu items, prices, availability, hours, or page sections in the dashboard are reflected on the public business website without redeployment.
- **FR-3 Input Validation:** All public forms (reservations, enquiries) and dashboard mutations are validated client- and server-side using Zod schemas.
- **FR-4 Role-Based Access:** Only authenticated members of a business (`owner`, `manager`, `staff`) can access or mutate that business's dashboard data.
- **FR-5 Indian Hospitality Localization:** Currency defaults to INR (`₹`), restaurant schedules evaluate strictly in `Asia/Kolkata` (`IST`), phone validation supports Indian `+91`/10-digit formats as well as `+` international numbers, and dietary tags include _Veg_, _Non-Veg_, _Vegan_, _Jain_, and _Gluten-Free_.
- **FR-6 Demonstration Boundaries & Privacy:** Prior to Phase 05 database integration, reservation and enquiry submissions run strictly client-side in-memory (`demonstration_validated` status) with no live table inventory, zero external SMS/email delivery, zero `localStorage`/`sessionStorage`/cookie/log persistence, and non-routable fictional demonstration contacts (`+91 80 0000 0000`, `.example` email).
- **FR-7 Demonstration Menu & QR Management Boundaries:** Dashboard menu/category edits inside `/dashboard/menu*` operate in a workspace-scoped in-memory React session (updating `/dashboard` Overview and sidebar metrics during navigation, resetting cleanly on reload or via explicit reset, without mutating canonical seed constants or persisting across reloads). QR signage links to the tenant-scoped `/s/[slug]/menu` path, generates SVG and PNG locally without external services, and surfaces a prominent localhost/local-host scan limitation notice unless hosted under a public HTTPS origin.

## 6. Non-Functional Requirements

- **Performance:** Public restaurant pages target Lighthouse Performance ≥ 95, fast SSR/ISR delivery, optimized images (`next/image`), and minimal client JS.
- **Security:** Strict tenant isolation via PostgreSQL Row-Level Security (RLS), HTTP-only session cookies, CSRF-safe server actions/route handlers, and zero client exposure of service-role keys.
- **Accessibility:** WCAG 2.1 AA compliance—semantic HTML, keyboard navigation, visible focus states, sufficient color contrast, and screen-reader-friendly forms.
- **Maintainability:** Strict TypeScript (`strict: true`), modular domain boundaries, and automated unit + E2E test coverage for critical flows.

## 7. Explicitly Excluded from MVP

To keep the initial release focused and commercially sharp, the following are **excluded** from the MVP:

- BizFlow public marketing website (Interface 1) — placeholder/redirect only if needed.
- Super-admin platform console (Interface 4).
- Online payment gateway integration (Razorpay/Stripe) or paid table deposits.
- Real-time POS / kitchen display system (KDS) integrations.
- Automated WhatsApp/SMS/email notification pipelines (status updates are managed in-dashboard first; notifications are a post-MVP phase).
- AI menu copywriting, demand forecasting, or automated chat assistants.
- Self-serve billing, subscription tiers, and custom domain DNS automation.

## 8. Demo Acceptance Criteria

The MVP is ready for client presentation when:

1. A prospective client can browse the _Saffron & Salt_ website on desktop and mobile with authentic editorial typography, zero layout shift, and zero generic template artifacts.
2. A diner can filter the menu, submit a reservation request, and submit an enquiry with clear validation and confirmation feedback.
3. An owner can sign into the BizFlow dashboard, see the newly submitted reservation and enquiry, change their statuses, and add/edit/disable a menu item.
4. Refreshing the public _Saffron & Salt_ website immediately reflects the dashboard menu and content changes.
5. Unauthorized users cannot access `/dashboard` or read/write another tenant's data.
6. Automated unit tests (Zod schemas, core helpers) and Playwright E2E smoke tests pass against the demo seed data.
