# 04 — On-Page SEO, Content Architecture & Keyword Strategy

> **Rubric Weight: 20%** — *"Choose one primary search phrase for each of the three pages. In your submission, give the page URL, target phrase and one sentence explaining what that searcher wants. Give each page a descriptive URL, distinct page title, meta description and clear main heading. Use internal links and write naturally."*

---

## 1. The Three Pages & Primary Keyword Matrix

| Page | Descriptive URL | Primary Target Search Phrase | Searcher Intent (1 Sentence for Submission) |
|---|---|---|---|
| **1. Homepage** | `/` *(canonical root)* | **`rooftop solar company in goa`** | The searcher wants a trusted local solar installer in Goa to evaluate their property type and help them take the next step toward installing rooftop solar. |
| **2. Residential Page** | `/residential-solar-goa` | **`home rooftop solar with battery backup goa`** | A Goa homeowner wants to understand how rooftop solar lowers electricity bills, when adding battery storage makes sense for power cuts, and how to book a home site survey. |
| **3. Commercial Page** | `/commercial-solar-goa` | **`solar installation for hotels and resorts in goa`** | A Goa hotel or resort owner or facility manager wants to assess whether rooftop solar can cut daytime AC and diesel generator costs without roof leaks or guest disruption. |

> **Why these 3 phrases work:**
> - Zero keyword cannibalization: each page targets a completely distinct audience and intent stage (local brand discovery vs. residential homeowner + battery vs. commercial hospitality/facility manager).
> - Natural Goa localization: aligns 100% with the assignment copy and real local search behavior.

---

## 2. Exact On-Page Metadata Blueprint

### Page 1: Homepage (`/`)
- **`<title>`:** `Suncoast Energy | Rooftop Solar Company in Goa for Homes & Resorts` *(63 chars)*
- **`<meta name="description">`:** `Suncoast Energy designs and installs monsoon-ready rooftop solar systems in Goa for homeowners and hospitality businesses. Explore options and book a site visit.` *(158 chars)*
- **`<h1>`:** `Rooftop Solar Engineered for Goa’s Homes and Businesses`
- **Natural Keyword Placement:** Mentioned once in hero subtitle/intro, once in "About Suncoast" section, and reflected in structured `LocalBusiness` JSON-LD schema.

### Page 2: Residential (`/residential-solar-goa`)
- **`<title>`:** `Home Rooftop Solar with Battery Backup in Goa | Suncoast Energy` *(63 chars)*
- **`<meta name="description">`:** `Compare grid-tied vs. hybrid home rooftop solar with battery backup in Goa. Estimate system size, learn what to prepare, and request a site visit from your phone.` *(160 chars)*
- **`<h1>`:** `Home Rooftop Solar & Battery Backup for Goa Homeowners`
- **Mandatory Page Sections (per PDF):**
  1. How home rooftop solar works in Goa (GED net-metering explained simply).
  2. **When battery backup actually helps** (and when grid-tied is cheaper/smarter — builds huge credibility!).
  3. **What to prepare for your site visit** (4-item visual checklist).
  4. Interactive Home Size & Backup Advisor + Embedded Site-Visit Request Form.

### Page 3: Commercial (`/commercial-solar-goa`)
- **`<title>`:** `Solar Installation for Hotels & Resorts in Goa | Suncoast` *(57 chars)*
- **`<meta name="description">`:** `Cut daytime HVAC and diesel generator costs with commercial solar installation for hotels and resorts in Goa. Built for coastal weather and zero guest disruption.` *(159 chars)*
- **`<h1>`:** `Rooftop Solar Installation for Hotels & Resorts in Goa`
- **Mandatory Page Sections (per PDF):**
  1. Why Goa hospitality properties match solar generation curves (daytime cooling, pool pumps, kitchens).
  2. Interactive Resort Load & DG Offset Explorer.
  3. **Facility Manager & Owner Q&A** (waterproofing/monsoon, coastal corrosion-resistant mounting, DG synchronization, phased guest-friendly installation, illustrative payback).
  4. Embedded Facility Site-Visit Request Form.

---

## 3. Internal Linking Architecture (Graph)

Reviewers check *"Use internal links and write naturally"*. Every page should link cleanly with descriptive anchor text (never `"click here"`):

- **Header Navigation (All Pages):**
  - Logo -> `/`
  - `Home Solar` -> `/residential-solar-goa`
  - `Hotels & Resorts` -> `/commercial-solar-goa`
- **Homepage (`/`):**
  - Residential Card CTA -> `/residential-solar-goa` (*"Explore home solar & battery options"*)
  - Commercial Card CTA -> `/commercial-solar-goa` (*"Explore solar for Goa hotels & resorts"*)
  - Interactive Fit Finder result CTA -> routes to `/residential-solar-goa#advisor` or `/commercial-solar-goa#explorer`
- **Residential Page (`/residential-solar-goa`):**
  - Subtle cross-link banner/footer: *"Manage a guesthouse, hotel, or commercial property? See our [solar installation guide for Goa hotels and resorts](/commercial-solar-goa)."*
  - Breadcrumb: `Home` (`/`) `>` `Residential Solar in Goa`
- **Commercial Page (`/commercial-solar-goa`):**
  - Subtle cross-link banner/footer: *"Looking for your own residence instead? Read about [home rooftop solar with battery backup in Goa](/residential-solar-goa)."*
  - Breadcrumb: `Home` (`/`) `>` `Hotels & Resorts Solar in Goa`
- **Footer (All Pages):**
  - All 3 routes + Suncoast Energy Private Limited | Goa | `info@suncoastenergy.in`

---

## 4. Technical SEO Extras (High Impact, Low Effort)
1. **Dynamic `sitemap.ts` & `robots.ts`** generated natively by Next.js App Router.
2. **Canonical URLs** (`alternates.canonical`) on each page using `NEXT_PUBLIC_SITE_URL`.
3. **Structured Data (JSON-LD):**
   - Homepage: `LocalBusiness` / `HomeAndConstructionBusiness` (`areaServed: "Goa, India"`, `email: "info@suncoastenergy.in"`).
   - Commercial & Residential pages: `FAQPage` JSON-LD matching the visible Q&A sections (strictly reflecting visible content only!).
4. **Illustrative Data Labeling Rule:**
   - Any numbers (e.g., `Illustrative 5 kWp Goa home scenario`, `Estimated savings: ₹4,200–₹5,500/month — illustrative figure`) will carry explicit visible badges/captions so we pass the PDF's strict labeling audit.
