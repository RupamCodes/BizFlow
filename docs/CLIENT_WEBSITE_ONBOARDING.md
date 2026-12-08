# Client Website Onboarding Guide

**BizFlow Restaurant Website Engine — Client Onboarding Documentation**

This guide walks through the complete process of creating a custom restaurant website using BizFlow's reusable configuration engine. It covers everything from initial information gathering to production launch.

---

## Table of Contents

1. [Overview](#overview)
2. [Required Information Checklist](#required-information-checklist)
3. [Branding Requirements](#branding-requirements)
4. [Logo & Photography Requirements](#logo--photography-requirements)
5. [Menu Collection Format](#menu-collection-format)
6. [Contact Information](#contact-information)
7. [Opening Hours](#opening-hours)
8. [Domain & Hosting Requirements](#domain--hosting-requirements)
9. [Optional Integrations](#optional-integrations)
10. [Configuration Instructions](#configuration-instructions)
11. [Local Preview Instructions](#local-preview-instructions)
12. [Client Approval Process](#client-approval-process)
13. [Production Launch Checklist](#production-launch-checklist)
14. [Maintenance Process](#maintenance-process)
15. [Restaurant Onboarding Questionnaire](#restaurant-onboarding-questionnaire)
16. [Supported Features & Limitations](#supported-features--limitations)

---

## Overview

BizFlow's restaurant website engine allows us to create custom websites for restaurants, cafés, and hospitality businesses by configuring a single, validated codebase — rather than rewriting the application for each client.

**What this means for you:**
- Your website shares a battle-tested foundation (accessibility, performance, SEO)
- Your brand, content, menu, and photos are uniquely yours
- Changes to the core platform benefit all clients automatically
- Configuration is validated before deployment — no broken websites

**What you'll provide:**
- Business details (name, address, concept)
- Brand assets (logo, colors, fonts)
- Menu data (categories, items, prices, dietary info)
- Photography (hero, interior, dishes, team)
- Contact info & opening hours
- Domain preferences

---

## Required Information Checklist

### ✅ Business Identity
- [ ] Restaurant legal name
- [ ] Preferred URL slug (lowercase, hyphens only — e.g., `green-garden-bistro`)
- [ ] Tagline (one sentence, max 160 chars)
- [ ] Description (2-3 sentences, max 500 chars)
- [ ] Restaurant category (fine-dining / casual-dining / cafe / bakery / bar / food-truck / catering / cloud-kitchen / other)
- [ ] Currency (INR / USD / EUR / GBP / AED / SGD)
- [ ] Timezone (IANA format — e.g., `Asia/Kolkata`, `America/New_York`)
- [ ] Full address (street, city, state, postal code, country)
- [ ] Year established (optional)

### ✅ Brand Identity
- [ ] Primary brand color (hex code — e.g., `#D99532`)
- [ ] Secondary brand color (hex code)
- [ ] Accent color (hex code)
- [ ] Font preferences (we use Playfair Display for headlines, DM Sans for body — custom fonts available on request)
- [ ] Logo files (see [Logo Requirements](#logo--photography-requirements))

### ✅ Homepage Content
- [ ] Hero headline (split into two parts — e.g., "Regional Indian kitchens, " + "served at an unhurried pace.")
- [ ] Hero subheadline (1-2 sentences)
- [ ] Hero image (see photography requirements)
- [ ] Primary CTA label & link (e.g., "Reserve a Table" → `/reservations`)
- [ ] Secondary CTA label & link (e.g., "Explore the Menu" → `/menu`)
- [ ] Hours summary line (e.g., "Tue–Sun · Coffee Bar 9 AM · Dining 12 PM–11 PM")
- [ ] Story title & 2-3 paragraphs
- [ ] 3 story pillars (title + detail each)
- [ ] Story image
- [ ] Signature dishes section title & description
- [ ] Dining experience: 2 spaces (each with eyebrow, title, description, service window, image)
- [ ] Gallery preview section title & description
- [ ] Visit & Reserve section content

### ✅ Digital Menu
- [ ] Menu categories (name, description, display order)
- [ ] Menu items for each category:
  - [ ] Name
  - [ ] Description
  - [ ] Price (in minor units — paise for INR, cents for USD)
  - [ ] Dietary tags (veg / non-veg / vegan / jain / gluten-free)
  - [ ] Ingredients list
  - [ ] Allergens (optional)
  - [ ] Availability (true/false)
  - [ ] Featured status (true/false)
  - [ ] Featured placement (photographed / print-list / none)
  - [ ] Display order
  - [ ] Photo (optional but recommended for featured items)
- [ ] Allergy disclaimer text

### ✅ Contact Information
- [ ] Phone number (display format + E.164 format)
- [ ] Email address
- [ ] WhatsApp number (optional)
- [ ] Full address (same as business identity)
- [ ] Map destination URL (Google Maps / Apple Maps / OpenStreetMap)
- [ ] Social media links (Instagram, Facebook, Twitter, LinkedIn, YouTube, TikTok)
- [ ] Opening hours (per day or day ranges)

### ✅ Reservation Configuration
- [ ] Enabled? (yes/no)
- [ ] Party size limits (min / max / large group threshold)
- [ ] Advance booking window (days)
- [ ] Same-day lead time (minutes)
- [ ] Closed weekdays (0=Sun … 6=Sat)
- [ ] Closure reasons per closed day
- [ ] Service periods:
  - [ ] Label (e.g., "Lunch", "Dinner", "Morning Coffee")
  - [ ] Start time / End time
  - [ ] Slot interval (minutes)
  - [ ] Days of week
  - [ ] Notes
- [ ] Walk-in policy note
- [ ] Integration mode (demo / email / webhook / api / widget)

### ✅ Feature Switches
- [ ] Gallery (yes/no)
- [ ] Digital Menu (yes/no)
- [ ] Reservations (yes/no)
- [ ] Enquiry Form (yes/no)
- [ ] WhatsApp Contact (yes/no)
- [ ] Social Media Links (yes/no)
- [ ] Commercial Attribution (yes/no — shows "Get a website for your restaurant" CTA)
- [ ] Demonstration Notice (yes/no — marks site as fictional demo)

### ✅ SEO & Media
- [ ] Page title (max 70 chars)
- [ ] Meta description (max 160 chars)
- [ ] Open Graph title (optional)
- [ ] Open Graph description (optional)
- [ ] Open Graph image (1200×630 recommended)
- [ ] Canonical URL (production domain)
- [ ] Robots index/follow (true/false)
- [ ] Photography credits (author, license, license URL, source URL, images used)

---

## Branding Requirements

### Color Palette
We require **three hex colors** that define your brand:

| Color | Purpose | Contrast Requirement |
|-------|---------|---------------------|
| Primary | Main CTAs, buttons, key accents | Must pass WCAG AA on white & dark backgrounds |
| Secondary | Secondary buttons, outlines, hover states | Must pass WCAG AA |
| Accent | Highlights, links, decorative elements | Must pass WCAG AA |

**Example (Saffron & Salt):**
- Primary: `#D99532` (Saffron gold)
- Secondary: `#641F2B` (Wine/oxblood)
- Accent: `#C8A97E` (Warm gold)

**Tip:** If you have a brand guide, share the hex codes. If not, we can extract colors from your logo.

### Typography
Default font stack (works beautifully for most restaurants):
- **Display (headlines):** Playfair Display — elegant serif
- **Body (text):** DM Sans — clean, readable sans-serif
- **Mono (code/numbers):** JetBrains Mono

Custom fonts are supported but require:
- Web font license (we cannot use unlicensed fonts)
- WOFF2 format files
- Fallback font specified

### Logo Variants
We need your logo in **multiple formats** (see [Photography Requirements](#logo--photography-requirements) for specs).

---

## Logo & Photography Requirements

### Logo Files (Required)

| Variant | Use Case | Format | Size |
|---------|----------|--------|------|
| Primary (full) | Header, footer, hero | SVG (preferred) or PNG | Scalable / 400×200px min |
| Mark only | Favicon, app icon, small spaces | SVG / PNG | 100×100px min |
| Horizontal | Wide headers, email signatures | SVG / PNG | 400×100px min |
| Light version | Dark backgrounds | SVG / PNG | Same as primary |
| Dark version | Light backgrounds | SVG / PNG | Same as primary |
| Favicon | Browser tab | ICO / PNG | 32×32, 16×16 |
| Apple Touch Icon | iOS home screen | PNG | 180×180 |

**Format notes:**
- **SVG preferred** — scales perfectly, small file size
- **PNG acceptable** — provide @2x and @3x for retina
- **Transparent background** required for all variants
- **No taglines/text** in mark-only version

### Photography Requirements

| Image | Purpose | Dimensions | Format | Notes |
|-------|---------|------------|--------|-------|
| Hero main | Homepage hero background | 1600×1010 (3:2) | JPG/WebP | High quality, horizontal |
| Story/interior | Story section | 1600×1224 (4:3) | JPG/WebP | Warm, inviting |
| Space 1 | Dining experience | 1600×1066 (3:2) | JPG/WebP | Main dining area |
| Space 2 | Dining experience | 1600×1066 (3:2) | JPG/WebP | Bar/private/alternative |
| Gallery (6-12) | Full gallery | 1600×1200 (4:3) or 1200×1600 (3:4) | JPG/WebP | Mix of orientations |
| Featured dishes (3-6) | Menu highlights | 1200×1200 (1:1) | JPG/WebP | Square, well-lit |
| OG social share | Facebook/Twitter/LinkedIn | 1200×630 (1.91:1) | JPG | Branded, with logo |
| Favicon source | Auto-generated | 512×512 | PNG | High-res logo mark |

**Quality standards:**
- **Minimum 72 DPI**, 150+ DPI preferred for print crossover
- **sRGB color space**
- **Under 500KB each** (we optimize via Next.js Image)
- **Professional lighting** — avoid flash, use natural light
- **Model releases** if people are recognizable
- **License verification** — you must own or have license for all images

**Photography credits (required for each image):**
- Photographer name
- License (CC0, CC BY-SA 4.0, commercial license, etc.)
- License URL
- Source URL (if from stock)
- Which images they cover

---

## Menu Collection Format

### Spreadsheet Template (Recommended)

Provide menu data in **CSV/Excel/Google Sheets** with these columns:

| Column | Required | Example | Notes |
|--------|----------|---------|-------|
| category_id | ✅ | `starters` | Lowercase, hyphens only |
| category_name | ✅ | `Starters` | Display name |
| category_description | | `Small plates to begin` | Optional |
| category_order | ✅ | `1` | Number |
| item_id | ✅ | `tomato-soup` | Lowercase, hyphens only |
| item_name | ✅ | `Roasted Tomato Soup` | Display name |
| item_description | ✅ | `Creamy soup with basil oil` | 1-2 sentences |
| price_paise | ✅ | `35000` | Minor units (paise/cents) |
| dietary_tags | | `veg,vegan,gluten-free` | Comma-separated from: veg, non-veg, vegan, jain, gluten-free |
| ingredients | | `tomatoes, basil, cream, onion` | Comma-separated |
| allergens | | `Dairy` | Comma-separated |
| is_available | ✅ | `true` | true/false |
| is_featured | | `false` | true/false |
| featured_placement | | `photographed` | photographed / print-list / (empty) |
| display_order | ✅ | `1` | Number within category |
| image_filename | | `tomato-soup.jpg` | Filename in tenant folder |

### Price Format
- **INR:** Paise (₹350.00 → `35000`)
- **USD:** Cents ($12.00 → `1200`)
- **EUR:** Cents (€12.00 → `1200`)
- **Other:** Minor currency units

### Dietary Tags (Standardized)
| Tag | Meaning |
|-----|---------|
| `veg` | Vegetarian (no meat/poultry/seafood) |
| `non-veg` | Contains meat/poultry/seafood |
| `vegan` | Plant-based (no dairy, egg, honey) |
| `jain` | No onion, garlic, root vegetables |
| `gluten-free` | No wheat, maida, barley |

**Important:** Dietary tags indicate *ingredients only* — they do **not** guarantee allergen-free preparation. The allergy disclaimer makes this clear.

---

## Contact Information

### Phone
Provide in **both formats**:
- **Display format:** `+91 80 1234 5678` (how it appears on site)
- **E.164 format:** `+918012345678` (for tel: links, WhatsApp)

### Email
- Primary reservation/contact email
- Must be monitored regularly
- We'll create `mailto:` links

### WhatsApp (Optional)
- Full URL: `https://wa.me/918012345678`
- Or API URL: `https://api.whatsapp.com/send?phone=918012345678`
- Pre-filled message supported

### Address
- Line 1: Street address
- Line 2: Building, floor, landmark (optional)
- City, State, Postal Code, Country

### Map Destination
Provide a **Google Maps / Apple Maps / OpenStreetMap URL** that opens directly to your location.

### Social Media
For each platform, provide:
- Profile URL
- Display label (optional)
- Whether to show in footer/header

---

## Opening Hours

Provide as **day ranges** with consistent formatting:

```
Tuesday – Thursday: 12:00 PM – 10:00 PM (Last seating 9:00 PM)
Friday – Saturday: 12:00 PM – 11:00 PM (Last seating 10:00 PM)
Sunday: 11:00 AM – 9:00 PM (Brunch from 11:00 AM)
Monday: Closed (Team rest & prep day)
```

**Supported formats:**
- 12-hour with AM/PM (preferred)
- 24-hour (e.g., 12:00 – 22:00)
- "Closed" for closed days
- Notes in parentheses

---

## Domain & Hosting Requirements

### Domain Options

| Option | Description | Best For |
|--------|-------------|----------|
| Subdomain on our domain | `your-restaurant.bizflow.app` | Quick demos, testing |
| Your custom domain | `www.your-restaurant.com` | Production |
| Subdirectory on your domain | `your-website.com/restaurant` | Multi-brand sites |

### DNS Requirements (Custom Domain)
- **A record** → Vercel IP (provided at launch)
- **CNAME** → `cname.vercel-dns.com` (for www)
- **CAA record** → Allow Let's Encrypt / Vercel SSL

### Hosting
- **Platform:** Vercel (current)
- **Plan:** Pro or Enterprise (for commercial use, custom domains, team access)
- **SSL:** Automatic (Let's Encrypt via Vercel)
- **CDN:** Global (Vercel Edge Network)
- **Analytics:** Vercel Analytics (optional)

### Environment Variables (Production)
```
NEXT_PUBLIC_APP_URL=https://your-domain.com
NEXT_PUBLIC_DEFAULT_TENANT_SLUG=your-slug
# Supabase (Phase 05)
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=... (server only)
```

---

## Optional Integrations

| Integration | Status | Notes |
|-------------|--------|-------|
| **Reservation widget** (Resy, OpenTable, SevenRooms) | Planned | Embed iframe or API |
| **POS integration** (Square, Toast, Clover) | Planned | Menu sync, ordering |
| **Email marketing** (Mailchimp, ConvertKit) | Planned | Newsletter signup |
| **Analytics** (GA4, Plausible, Fathom) | Ready | Add measurement ID |
| **Chat widget** (Intercom, Crisp, Tawk.to) | Ready | Embed script |
| **Review widgets** (Google, TripAdvisor) | Ready | Embed iframe |
| **Payment/Deposit** (Stripe, Razorpay) | Planned | Reservation deposits |
| **Loyalty program** | Planned | Customer accounts |

**Current production-ready:** Demo mode (local validation only), email notifications via form submission.

---

## Configuration Instructions

### For Developers / Technical Team

Once you have all the information above:

1. **Run the tenant creation CLI:**
   ```bash
   npm run tenant:create -- --slug your-restaurant-slug --name "Your Restaurant Name" --interactive
   ```

2. **This creates:**
   - `src/core/config/tenant-your-restaurant-slug.ts` (configuration file)
   - `public/images/tenants/your-restaurant-slug/` (asset directories)
   - Placeholder logo files

3. **Replace placeholder assets** in `public/images/tenants/your-restaurant-slug/` with real files

4. **Edit the configuration file** with real data:
   - Business details
   - Brand colors
   - Homepage content
   - Menu data
   - Contact info
   - Reservation rules
   - SEO settings

5. **Register the tenant** in `src/core/config/tenant-registry.ts`:
   ```typescript
   import { yourRestaurantSlugConfig } from './tenant-your-restaurant-slug';
   
   export const TENANT_REGISTRY = {
     'saffron-and-salt': saffronAndSaltConfig,
     'test-cafe': testCafeConfig,
     'your-restaurant-slug': yourRestaurantSlugConfig,
   };
   ```

6. **Validate:**
   ```bash
   npm run tenant:validate -- --slug your-restaurant-slug
   npm run typecheck
   npm run lint
   npm run test
   ```

7. **Test locally:**
   ```bash
   npm run dev
   # Visit http://localhost:3000/s/your-restaurant-slug
   ```

### For Non-Technical Team

Use the **onboarding questionnaire** (below) to collect all information, then share with the technical team. They will handle steps 1-7 above.

---

## Local Preview Instructions

### Prerequisites
- Node.js 22+
- npm 10+
- Git

### Steps
```bash
# 1. Clone repository
git clone https://github.com/RupamCodes/BizFlow.git
cd BizFlow

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open in browser
# Main demo: http://localhost:3000/
# Your tenant: http://localhost:3000/s/your-restaurant-slug
# Menu: http://localhost:3000/s/your-restaurant-slug/menu
# Gallery: http://localhost:3000/s/your-restaurant-slug/gallery
# Reservations: http://localhost:3000/s/your-restaurant-slug/reservations
# Contact: http://localhost:3000/s/your-restaurant-slug/contact
```

### Testing Checklist
- [ ] Homepage loads with correct branding
- [ ] Hero image displays
- [ ] Navigation works (all links)
- [ ] Menu loads with categories & items
- [ ] Dietary tags show correctly
- [ ] Prices format correctly (₹ / $ / €)
- [ ] Gallery displays images with captions
- [ ] Reservations form validates correctly
- [ ] Contact form submits
- [ ] Footer shows correct hours & contact
- [ ] Mobile responsive (test at 320px, 390px, 768px)
- [ ] Dark/light mode (if applicable)
- [ ] SEO meta tags present (view source)

---

## Client Approval Process

### Stage 1: Information Collection (Week 1)
- [ ] Client completes onboarding questionnaire
- [ ] Assets delivered (logos, photos)
- [ ] Menu spreadsheet reviewed

### Stage 2: Configuration & Development (Week 2)
- [ ] Technical team creates tenant config
- [ ] Assets optimized & placed
- [ ] Local preview shared with client

### Stage 3: Review & Feedback (Week 2-3)
- [ ] Client reviews staging URL
- [ ] Feedback collected (content, colors, photos, menu)
- [ ] Revisions applied (max 2 rounds included)

### Stage 4: Final Approval (Week 3)
- [ ] Client signs off on:
  - [ ] Visual design & branding
  - [ ] All content accuracy
  - [ ] Menu completeness
  - [ ] Contact info correctness
  - [ ] Reservation rules
  - [ ] Photography credits
- [ ] Domain configured (if custom)

### Stage 5: Production Launch (Week 3-4)
- [ ] Deploy to production
- [ ] DNS propagated
- [ ] SSL active
- [ ] Analytics connected
- [ ] Search console submitted

---

## Production Launch Checklist

### Pre-Launch
- [ ] All configurations validated (`npm run tenant:validate -- --all`)
- [ ] TypeScript compiles (`npm run typecheck`)
- [ ] Linting passes (`npm run lint`)
- [ ] Tests pass (`npm run test`)
- [ ] Build succeeds (`npm run build`)
- [ ] All placeholder assets replaced
- [ ] Photography credits accurate & licenses valid
- [ ] No fictional/demo data in production config
- [ ] `isDemo: false` in business identity
- [ ] `demonstrationNotice: false` in features
- [ ] `robotsIndex: true` in SEO
- [ ] Canonical URLs point to production domain
- [ ] OG images uploaded & accessible
- [ ] Favicon & Apple touch icon present
- [ ] Custom domain DNS configured
- [ ] Vercel project linked to repo
- [ ] Environment variables set in Vercel
- [ ] Preview deployment tested

### Launch Day
- [ ] Production deployment promoted
- [ ] DNS propagated (check with `dig`)
- [ ] SSL certificate active (check for 🔒)
- [ ] All pages load correctly
- [ ] Forms submit successfully
- [ ] Analytics recording
- [ ] Search Console sitemap submitted
- [ ] Social sharing tested (Facebook Debugger, Twitter Card Validator)
- [ ] QR codes generated & tested (if applicable)

### Post-Launch (Week 1)
- [ ] Monitor error rates (Vercel logs)
- [ ] Check Core Web Vitals
- [ ] Verify form submissions received
- [ ] Client confirms inquiries coming through
- [ ] Schedule 30-day check-in

---

## Maintenance Process

### Ongoing (Monthly)
- [ ] Dependency updates (`npm update`, review changelogs)
- [ ] Security audit (`npm audit`)
- [ ] Performance check (Lighthouse)
- [ ] Backup verification (Vercel deployments)
- [ ] Analytics review

### Content Updates (As Needed)
- Menu changes (seasonal, price updates)
- Hours changes (holidays, special events)
- Photo updates (new dishes, renovations)
- Team/bio updates
- Blog/news posts (if blog feature added)

### Process for Client Updates
1. Client requests change via email/ticket
2. Team validates request (scope, timeline)
3. Changes made in config / assets
4. Validation run (`npm run tenant:validate`)
5. Preview deployment shared
6. Client approves
7. Production deployment

### Emergency Fixes
- Critical bugs: Hotfix branch → immediate deploy
- Security issues: Immediate patch + deploy
- Downtime: Vercel rollback to previous deployment

---

## Restaurant Onboarding Questionnaire

### Section 1: Business Basics
| Field | Your Answer |
|-------|-------------|
| Legal business name | |
| Trading name (if different) | |
| Preferred URL slug (e.g., `green-garden`) | |
| Tagline (one sentence) | |
| Description (2-3 sentences) | |
| Restaurant category | |
| Currency | |
| Timezone | |
| Street address | |
| City | |
| State/Province | |
| Postal code | |
| Country | |
| Year established | |

### Section 2: Brand Identity
| Field | Your Answer |
|-------|-------------|
| Primary color (hex) | |
| Secondary color (hex) | |
| Accent color (hex) | |
| Do you have a brand guide? (Y/N) | |
| Custom fonts? (provide files/license) | |

### Section 3: Logo & Photography
| Asset | Provided? | File Name / Notes |
|-------|-----------|-------------------|
| Primary logo (SVG/PNG) | ☐ | |
| Mark-only logo | ☐ | |
| Horizontal logo | ☐ | |
| Light version | ☐ | |
| Dark version | ☐ | |
| Hero image (1600×1010) | ☐ | |
| Story/interior image (1600×1224) | ☐ | |
| Space 1 image (1600×1066) | ☐ | |
| Space 2 image (1600×1066) | ☐ | |
| Gallery images (6-12) | ☐ | |
| Featured dish photos (3-6) | ☐ | |
| OG social image (1200×630) | ☐ | |
| Photography credits (per image) | ☐ | |

### Section 4: Homepage Content
| Field | Your Answer |
|-------|-------------|
| Hero headline part 1 | |
| Hero headline part 2 (accent) | |
| Hero subheadline | |
| Primary CTA label | |
| Primary CTA link | |
| Secondary CTA label | |
| Secondary CTA link | |
| Hours summary line | |
| Story title | |
| Story paragraph 1 | |
| Story paragraph 2 | |
| Story paragraph 3 (optional) | |
| Pillar 1 title / detail | |
| Pillar 2 title / detail | |
| Pillar 3 title / detail | |
| Signature dishes title | |
| Signature dishes description | |
| Space 1 eyebrow / title / description / service window | |
| Space 2 eyebrow / title / description / service window | |
| Gallery preview title / description | |

### Section 5: Menu
**Attach spreadsheet** with columns per [Menu Collection Format](#menu-collection-format).

| Summary | Your Answer |
|---------|-------------|
| Number of categories | |
| Number of items | |
| Allergy disclaimer text | |

### Section 6: Contact & Hours
| Field | Your Answer |
|-------|-------------|
| Phone (display) | |
| Phone (E.164) | |
| Email | |
| WhatsApp URL (optional) | |
| Address line 1 | |
| Address line 2 | |
| Map URL | |
| Social: Instagram URL | |
| Social: Facebook URL | |
| Social: Other | |
| Opening hours (per day range) | |

### Section 7: Reservations
| Field | Your Answer |
|-------|-------------|
| Enabled? (Y/N) | |
| Min party size | |
| Max party size | |
| Large group threshold | |
| Advance booking (days) | |
| Same-day lead (minutes) | |
| Closed weekdays (0=Sun..6=Sat) | |
| Closure reasons | |
| Service periods (label, time, interval, days, notes) | |
| Walk-in note | |
| Integration mode (demo/email/webhook/api/widget) | |

### Section 8: Features
| Feature | Enabled? |
|---------|----------|
| Gallery | ☐ |
| Digital Menu | ☐ |
| Reservations | ☐ |
| Enquiry Form | ☐ |
| WhatsApp Contact | ☐ |
| Social Media Links | ☐ |
| Commercial Attribution | ☐ |
| Demonstration Notice | ☐ |

### Section 9: SEO
| Field | Your Answer |
|-------|-------------|
| Page title (max 70) | |
| Meta description (max 160) | |
| OG title (optional) | |
| OG description (optional) | |
| Canonical URL (production) | |
| Robots index/follow | ☐ / ☐ |

### Section 10: Domain & Launch
| Field | Your Answer |
|-------|-------------|
| Domain type (subdomain / custom / subdirectory) | |
| Custom domain (if applicable) | |
| Target launch date | |
| Analytics (GA4 ID / Plausible / none) | |
| Special requirements | |

---

## Supported Features & Limitations

### ✅ Currently Supported (Production-Ready)
- Multi-tenant configuration system with Zod validation
- Responsive homepage with hero, story, signature dishes, dining experience, gallery preview, visit/reserve
- Interactive digital menu with categories, filtering, dietary tags, search
- Editorial gallery with lightbox, attribution, responsive grid
- Reservation form with service periods, validation, demo mode
- Contact/enquiry form with validation
- SEO meta tags, Open Graph, Twitter Cards, canonical URLs
- QR code generation for menu links
- Photography credits & license display
- Design token system (colors, typography, spacing per tenant)
- Feature switches (enable/disable sections)
- Type-safe configuration with compile-time validation
- Automated validation CLI
- Tenant creation CLI with starter templates
- Vercel deployment with preview URLs

### 🚧 In Development / Planned
- Database-backed tenant storage (Supabase/PostgreSQL — Phase 05)
- Authentication & client portal for self-service edits
- Reservation integrations (Resy, OpenTable, SevenRooms, custom webhook)
- POS menu synchronization
- Online ordering & payment (Stripe, Razorpay)
- Multi-language / i18n support
- Blog / news section
- Email marketing integration
- Advanced analytics dashboard
- White-label admin panel

### ❌ Not Implemented (Explicit Exclusions)
- **Supabase/PostgreSQL backend** — Phase 05
- **Production authentication** — Phase 05
- **Database persistence** — Phase 05
- **Subscription billing** — Future SaaS phase
- **Payment processing** — Future SaaS phase
- **AI automation** — Not planned
- **Super-admin dashboard** — Phase 05+
- **Visual website builder** — Not planned (config-driven)
- **Major visual redesigns** — This engine preserves the refined design system

### ⚠️ Known Limitations
1. **Static configuration only** — Changes require code deployment (no CMS yet)
2. **Single demo reservation mode** — No live table management
3. **No client self-service** — All config changes by developers
4. **Image optimization** — Requires manual asset placement in `public/`
5. **Photography credits** — Manual entry, no automated license checking
6. **Domain management** — Manual DNS + Vercel config
7. **Analytics** — Basic Vercel Analytics only, no custom events dashboard

---

## Support & Escalation

| Issue Type | Response Time | Contact |
|------------|---------------|---------|
| Production down | < 1 hour | Emergency Slack / Phone |
| Critical bug | < 4 hours | GitHub Issue (urgent label) |
| Content update request | < 2 business days | Email / Ticket |
| Feature request | Next sprint planning | GitHub Discussion |
| Security vulnerability | Immediate | security@rupam.dev |

---

## Appendix: Quick Reference Commands

```bash
# Create new tenant (interactive)
npm run tenant:create -- --slug new-restaurant --interactive

# Create new tenant (non-interactive)
npm run tenant:create -- --slug new-restaurant --name "New Restaurant" --category cafe --currency USD

# Validate specific tenant
npm run tenant:validate -- --slug new-restaurant

# Validate all tenants
npm run tenant:validate -- --all

# Validate with JSON output
npm run tenant:validate -- --all --json

# Type check
npm run typecheck

# Lint
npm run lint

# Format
npm run format

# Test
npm run test

# Build
npm run build

# Dev server
npm run dev
```

---

*Last updated: December 2024 | BizFlow v0.1.0 | For internal use only*