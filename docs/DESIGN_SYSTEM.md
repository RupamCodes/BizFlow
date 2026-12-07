# BizFlow Design System

## 1. Visual Identity & Design Principles

BizFlow delivers two distinct, isolated visual experiences within a single modular codebase:

1. **BizFlow Business Dashboard (`[data-theme="dashboard"]`):** Precision SaaS workspace for restaurant owners and floor staff. Inspired by the clarity of Linear, Stripe, Raycast, and Vercel without copying any brand.
2. **Saffron & Salt Hospitality Website (`[data-theme="restaurant"]`):** Warm, editorial contemporary Indian dining room and filter-coffee bar identity.

### Core Principles Derived from Design Research

1. **Structural Restraint Over Decoration:** Clarity comes from `1px` hairline borders, consistent rhythm, and crisp typography—never gradients, glowing cards, or decorative drop shadows.
2. **Tabular Scannability:** Prices (`₹`), timestamps, party counts, and booking reference codes use `tabular-nums` and monospace identifiers so operational tables scan vertically without jitter.
3. **Editorial Rhythm in Hospitality:** Asymmetric 12-column grids, print-inspired two-column menu rules, generous negative space, and consistent aspect ratios (`4:3`, `3:2`, `4:5`, `16:9`).
4. **Zero Theme Leakage:** Both interfaces share semantic CSS variable names (`--bg-canvas`, `--bg-surface`, `--text-primary`, `--accent-primary`), scoped strictly inside `[data-theme="dashboard"]` and `[data-theme="restaurant"]`. Portaled overlays (`Dialog`, `Sheet`, `Select`, `DropdownMenu`, `Tooltip`) inherit the active scope via `ThemeScope`.
5. **Restrained Motion & Accessibility:** Simple CSS transitions (`150ms` dashboard / `220–350ms` hospitality) replace heavy motion libraries in this foundation phase, with global `prefers-reduced-motion: reduce` overrides.

---

## 2. Semantic Tokens (`src/styles/tokens.css`)

### BizFlow Dashboard (`[data-theme="dashboard"]`)

| Token               | Light Mode (Primary) | Dark Foundation (`data-mode="dark"`) | Purpose                                      |
| :------------------ | :------------------- | :----------------------------------- | :------------------------------------------- |
| `--bg-canvas`       | `#FAFAFA`            | `#09090B`                            | Main application background                  |
| `--bg-surface`      | `#FFFFFF`            | `#111114`                            | Panels, sidebar, header, table containers    |
| `--bg-elevated`     | `#FFFFFF`            | `#18181B`                            | Popovers, dialogs, drawers                   |
| `--bg-muted`        | `#F4F4F5`            | `#1F1F23`                            | Subtle wells, disabled inputs, table headers |
| `--border-subtle`   | `#E4E4E7`            | `#27272A`                            | Default hairline borders                     |
| `--border-strong`   | `#D4D4D8`            | `#3F3F46`                            | Hover borders and emphasis dividers          |
| `--text-primary`    | `#09090B`            | `#FAFAFA`                            | Headings, labels, table primary cells        |
| `--text-secondary`  | `#52525B`            | `#A1A1AA`                            | Descriptions, body copy, secondary cells     |
| `--text-muted`      | `#686870`            | `#8B8B95`                            | Captions, placeholders, uppercase labels     |
| `--accent-primary`  | `#0F766E`            | `#14B8A6`                            | Primary CTAs, active nav, focus rings        |
| `--radius-sm/md/lg` | `4px / 6px / 8px`    | `4px / 6px / 8px`                    | Restrained functional corner radii           |

### Saffron & Salt Restaurant (`[data-theme="restaurant"]`)

| Token                | Value             | Purpose                                       |
| :------------------- | :---------------- | :-------------------------------------------- |
| `--bg-canvas`        | `#FAF8F5`         | Alabaster page canvas                         |
| `--bg-surface`       | `#F2EDE6`         | Warm stone alternating sections & frames      |
| `--bg-elevated`      | `#FDFCFA`         | Form inputs and overlay surfaces              |
| `--border-subtle`    | `#E6E0D8`         | Subtle surface borders                        |
| `--border-hairline`  | `#DDD5CA`         | Menu item and section rules                   |
| `--text-primary`     | `#1C1917`         | Espresso ink                                  |
| `--text-secondary`   | `#57534E`         | Editorial descriptions                        |
| `--text-muted`       | `#6B645C`         | Eyebrows, captions, dietary metadata          |
| `--accent-primary`   | `#B44C2E`         | Terracotta primary reservation CTA & eyebrows |
| `--accent-secondary` | `#4A5D4E`         | Cardamom sage accents                         |
| `--radius-sm/md/lg`  | `2px / 3px / 4px` | Architectural print-inspired edges            |

---

## 3. Typography & Font Loading (`src/styles/fonts.ts`)

Fonts are loaded per route group so dashboard routes never pay the download cost of restaurant editorial fonts:

- **Dashboard (`(dashboard)` & `(auth)`):** `Inter` (`400`, `500`, `600`) + `Geist Mono` (`400`, `500`).
- **Restaurant (`(site)`):** `Instrument Serif` (`400` normal & italic) + `DM Sans` (`400`, `500`, `600`).
- **Dev Preview (`/dev/design-system`):** Loads both pairs so both themes can be inspected interactively.

---

## 4. Spacing, Sizing & Density

- **Base Unit:** `4px` (`--space-1` = `0.25rem` through `--space-24` = `6rem`).
- **Control Heights:** `sm` `32px`, `md` `36px`, `lg` `42px`, touch targets `44px` (`--control-touch`).
- **Icon Sizes:** `14px` (`--icon-xs`), `16px` (`--icon-sm`), `18px` (`--icon-md`), `20px` (`--icon-lg`).
- **Layout Widths:** Dashboard container `1280px` (`80rem`), sidebar `240px` (`15rem`), top bar `56px` (`3.5rem`), Editorial container `1200px` (`75rem`), Reading container `760px` (`47.5rem`).

---

## 5. Component Catalogue (`src/components/`)

### Shared UI Primitives (`src/components/ui/`)

- **Actions:** `Button` (`primary`, `secondary`, `outline`, `ghost`, `destructive`; `sm`/`md`/`lg`/`icon`/`icon-sm`; `isLoading`, `asChild`), `TextLink` (`default`, `muted`, `editorial`, `external`).
- **Forms:** `Input`, `Textarea`, `Label`, `Field` (`FieldDescription`, `FieldError`), `Select`, `Checkbox`, `Switch`.
- **Feedback:** `StatusBadge` (`neutral`, `accent`, `success`, `warning`, `destructive`, `info`), `Alert`, `Skeleton`, `EmptyState`, `Spinner`.
- **Data Presentation:** `Surface`, `Divider`, `Avatar`, `Table` (`TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell` with `numeric`), `MetricDisplay`, `Tooltip`.
- **Overlays:** `Dialog`, `DropdownMenu`, `Sheet` (left/right drawer), `ThemeScope`.

### Layout Foundations

- **Dashboard (`src/components/dashboard/`):** `BizFlowBrand` (geometric deep-teal brand SVG separate from restaurant assets), `DashboardShell` (sticky desktop sidebar with Operations & Presence/Workspace nav groups, demonstration workspace context badge, mobile `Sheet` drawer with focus return, contextual top bar), `DashboardAppShell` (route-aware active nav & live overview badge counts), `DashboardPageHeader`, `OperationalOverview` (desktop semantic table + `<640px` stacked mobile reservation cards, PII-free enquiry preview, menu category availability bars), and `DashboardPreviewDestination`.
- **Restaurant (`src/components/site/`):** `EditorialContainer`, `EditorialSection`, `EditorialGrid`, `SectionHeading`, `RestaurantNav`, `MediaFrame` (`4/3`, `3/2`, `4/5`, `16/9`), `RestaurantCta`.

---

## 6. Usage Examples

```tsx
import { ThemeScope } from '@/components/ui/theme-scope';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

export function ExampleForm() {
  return (
    <ThemeScope theme="restaurant">
      <Field id="guest-name" label="Guest Name" required>
        <Input id="guest-name" placeholder="Ananya Rao" />
      </Field>
      <Button variant="primary" size="lg">
        Reserve a Table
      </Button>
    </ThemeScope>
  );
}
```

---

## 7. Accessibility & Responsive Conventions

- **Keyboard & Focus:** Every interactive primitive uses semantic HTML or Radix UI accessibility primitives (`aria-invalid`, `aria-busy`, `aria-current`, `role="alert"`, focus trapping in `Dialog`/`Sheet`) and `:focus-visible` `2px` outlines.
- **Target Standard:** Designed around WCAG 2.2 AA contrast and focus visibility practices (contrast verified on token pairs; formal third-party accessibility certification has not yet been performed).
- **Responsive Breakpoints & Decisions:** Mobile-first (`320px` & `390px`) where `/dashboard` swaps wide tables for clean stacked mobile cards (`sm:hidden`) and collapses navigation into an accessible left `Sheet`; tablet (`768px`) keeps content cards full-width above desktop grids; small desktop (`1024px` where `DashboardShell` reveals the persistent `240px` sidebar) transitions primary split grids cleanly at `xl:` (`1280px`) so inner columns never overflow; desktop (`1440px` & `1920px`).
- **Route Favicon Isolation:** Platform and `/dashboard/*` routes use BizFlow's dark/teal SVG icon (`src/app/icon.svg`), whereas tenant restaurant routes override it cleanly with Saffron & Salt's hospitality arch icon (`src/app/(site)/s/[slug]/icon.svg`).
- **Development Preview:** `/dev/design-system` renders the live component matrix and layout foundations in development (`NODE_ENV !== 'production'`) and returns `404` (`notFound()`) in production builds.
