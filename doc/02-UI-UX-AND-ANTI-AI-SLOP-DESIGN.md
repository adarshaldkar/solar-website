# 02 — UI/UX Strategy & Anti-AI-Slop Design Direction

> **Goal:** Make Suncoast look like a **credible, grounded, Goan clean-energy engineering firm** — tactile, clean, trustworthy, and effortless to use on a phone — using **Suncoast's actual brand palette** extracted from the assignment PDF.

---

## 1. Exact Suncoast Brand Tokens (Verified Directly from PDF Pixels)

Pixel-sampled directly from `SUNCOAST_Full_Stack_Website_Assignment.pdf` (Page 1):

| Token Role | Exact Hex | Where It Appears in Suncoast's PDF | UI Usage |
|---|---|---|---|
| **Canvas / Base** | `#FFFFFF` / `#F8FAF9` | Clean crisp page background | Primary background (`#FFFFFF`) & subtle alternating band (`#F8FAF9`) |
| **Deep Title Navy** | `#113849` | Main document title (`"Build a solar website for Goa"`) | Display `<h1>`, hero headlines, primary dark nav/footer |
| **Body Ink Navy-Slate** | `#233B48` | Body copy & rubric table text | High-contrast body text (`>10:1` WCAG AAA contrast) |
| **Muted Ink** | `#405460` | Subtitles, metadata, captions | Helper labels, disclaimers, secondary copy |
| **Primary Emerald Green** | `#086957` | Section headings (`"Build three pages"`, `"Make a site-visit request work end to end"`) & tagline | Primary CTA buttons, active toggles, section markers, trust badges |
| **Soft Mint/Sage Wash** | `#E6F0ED` / `#D7E6E2` | Rubric table alternating tint & header wash | Interactive advisor result cards, checklist highlights, illustrative badges |
| **Suncoast Solar Orange-Red** | `#F29430` → `#EC522E` | `SUNCOAST` wordmark gradient | Restrained warm accent (sun icon, active step indicator, subtle gradient rule) — never gaudy neon |
| **Hairline Border** | `#E4E7E9` | Horizontal rules & table dividers | Crisp `1px` architectural borders on cards & inputs |
| **Semantic Error** | `#B42318` (bg `#FEF3F2`) | — | Accessible inline server/client validation feedback |

### Typography
- **Headings:** `Plus Jakarta Sans` (weights `600`, `700`, tight `-0.02em` tracking — echoes the crisp geometric sans in the Suncoast PDF without cartoonish `900` weight).
- **Body:** `Inter` (`16px` minimum on mobile so iOS/Android never auto-zooms inputs, `1.6` line-height).
- **Specs / Estimates:** `tabular-nums` (clean aligned kW, sq ft, and ₹ figures).

---

## 2. Anti-AI-Slop Checklist (What We Explicitly Avoid)

| Typical "AI-Generated Website" Tell | What Suncoast Does Instead |
|---|---|
| Dark mode + glowing neon cyan/purple blobs + heavy glassmorphism | **Suncoast's real daylight palette:** crisp white canvas, `#113849` navy ink, `#086957` emerald CTAs, `#F29430`–`#EC522E` sunrise accent, clean `1px solid #E4E7E9` framing. |
| Generic 3-column emoji cards (`🚀⚡🌞`) & buzzwords (*"Revolutionize your future"*) | **Concrete Goa engineering context:** sloped clay-tile vs. flat RCC terrace mounting, coastal humidity/corrosion considerations, GED bi-directional net metering, monsoon outage realities. |
| Unlabeled made-up ROI promises (*"Save ₹10 Lakhs Guaranteed!"*) | **Honest `Illustrative Estimate` badges** explaining assumptions (e.g., approximate roof area per kW, solar yield estimate) and confirming exact numbers are verified at the site survey. |
| Fake 5-star customer reviews or stock people in plastic hardhats | **Zero fabricated testimonials.** Real/authentic photos showing solar panels **on actual residential & commercial properties**, paired with transparent technical Q&A. |
| Hidden modal-only contact forms broken on mobile | **Inline, thumb-zone-friendly Site Visit Request form** right on both customer pages, auto-hydrated by the interactive decision tool above it. |

---

## 3. Mobile-First UX & Ergonomics (Core Requirement: *"request a site visit from a phone"*)

1. **390px Viewport First:** Single-column clean vertical rhythm on mobile; expandable 2-column split on desktop (`lg:grid-cols-12`). Zero horizontal scroll.
2. **Minimum 48px Touch Targets:** All buttons, property-type pills, bill sliders, and toggles meet `min-h-[48px]`.
3. **Smart Mobile Keyboards:**
   - Name: `autoComplete="name"`
   - Phone/WhatsApp mode: `type="tel" inputMode="tel" autoComplete="tel"`
   - Email mode: `type="email" inputMode="email" autoComplete="email"`
4. **Sticky Mobile Jump CTA (Customer Pages):** Subtle bottom or top pill (`"Request Site Visit ↓"`) that smoothly scrolls to `#site-visit-form` without blocking content.
5. **Zero-Friction 3 Required Fields + Optional Pre-Filled Context:**
   - Required (per brief): **Name**, **Contact Method** (segmented `Phone / WhatsApp` or `Email` toggle + input), **Property Type** (clear visual pills, smartly pre-selected per page).
   - Auto-attached (optional, zero typing!): Output from the interactive advisor above (e.g., estimated kW range, outage frequency, or property size) sent silently in `estimatorContext` so Suncoast's engineer arrives prepared.

---

## 4. Visuals & Interactive Decision Tools (1 Focused Tool per Page)

Remember the brief: *"Use visuals that help each visitor understand a solar option, and design an interaction that helps them decide what to do next."*

### Page 1: Homepage (`/`) — Clear Triage Router
- **Hero + 2-Card Property Router:** Immediately answers *"What does Suncoast do?"* and splits visitors cleanly:
  - **Homeowners in Goa** → `/residential-solar-goa`
  - **Commercial / Hospitality** (e.g., Hotels, Resorts, or chosen vertical) → `/commercial-solar-goa`
- **2-Tap Interactive "Starting Point Finder":**
  - Tap 1: Property type (`Home / Villa` vs. `Commercial Property`)
  - Tap 2: Main goal (`Cut monthly electricity bill` / `Backup during power cuts` / `Reduce daytime AC & generator load`)
  - Result: 1-sentence recommendation + direct deep-link CTA to the right customer page (`#advisor` or `#explorer`).

### Page 2: Residential Solar Page (`/residential-solar-goa`)
- **Interactive "Goa Home Solar & Battery Advisor":**
  - Monthly GED bill slider (`₹1,500` – `₹15,000+`)
  - Local outage reality selector (`Rare cuts` / `Occasional monsoon trips` / `Frequent feeder cuts`)
  - Roof structure (`Flat RCC Terrace` / `Sloped Mangalore Tiles`)
  - **Live Output (badged `Illustrative Goa Estimate`):**
    - Suggested capacity bracket (e.g., `3 kWp` – `5 kWp`) & shadow-free roof area needed
    - **Honest Battery Recommendation:** Explains clearly *when* Grid-Tied is smarter (lower cost, uses GED net metering when grid is stable) vs. *when* Hybrid + Battery helps (because standard grid-tied inverters **shut off during a power cut** for utility line safety!)
    - One-tap button: *"Carry this estimate into my site visit request ↓"*
- **Interactive Power Flow SVG Diagram:** Toggle between `Grid-Tied (No Battery)` and `Hybrid (With Battery)` to visually show daytime generation, net-meter export, and blackout backup behavior.
- **Interactive "What to Prepare for Your Site Visit" Checklist:** 4 checkable items (Recent GED electricity bill, Safe roof/terrace access, Main meter/DB photo, Note of afternoon tree/building shade).

### Page 3: Commercial / Industrial Solar Page (`/commercial-solar-goa`)
- Tailored to **one specific commercial customer** (e.g., **Goa Boutique Hotels & Resorts**, or **Verna/Kundaim Industrial & Cold Storage** — pending your confirmation!).
- **Interactive "Operation Load & System Explorer":**
  - Property scale selector + primary daytime load driver + backup power type (`DG Set` / `Grid Only`).
  - **Live Output (badged `Illustrative Sizing Guide`):** Suggested kWp bracket, daytime solar-to-load alignment visual, and key engineering readiness notes.
- **Owner & Facility Manager Q&A Accordion:** Directly answers operational objections (monsoon roof waterproofing, non-disruptive phased installation, DG synchronization/reverse-power protection, coastal corrosion hardware, paperwork & timelines).
- **Embedded Facility Site-Visit Request Form.**
