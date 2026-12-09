# 00 — Word-by-Word Requirements Breakdown & Senior Engineering Audit

> **Source verified against:** `SUNCOAST_Full_Stack_Website_Assignment.pdf` (Pages 1–2, text & layout extracted directly)  
> **Company:** Suncoast Energy Private Limited | Goa | `info@suncoastenergy.in`  
> **Role:** Full Stack Web Developer | Round 2 | **Suggested effort: 4–6 hours**  
> **Mode:** Requirements reference; verify live deployment and enquiry delivery separately before submission.

---

## 1. Assessment Rubric Audit (Where Your Score Lives)

| Area | Weight | Exact Check from PDF | How We Win Full Marks |
|---|---:|---|---|
| **Full-stack functionality** | **30%** | *"A valid enquiry reaches its destination. Invalid input gets a useful response."* | Shared server-side Zod validation, database-enforced allowed states, idempotent PostgreSQL persistence, and best-effort Resend notification after commit. A real destination test is still required for submission evidence. |
| **Customer experience** | **25%** | *"Relevant images and useful interactions help both owners explore their options and request a visit on a phone."* | Mobile-first layout, 44px+ controls for key selectors, relevant solar/property images, and focused interactive tools on customer pages. |
| **On-page SEO** | **20%** | *"The keywords fit each audience and are reflected in page content, metadata and links."* | Descriptive URLs, distinct `<title>`, distinct `<meta name="description">`, single clear `<h1>`, natural copy, intentional internal links across all 3 pages. |
| **Deployment & handover** | **15%** | *"The preview works, and another developer can follow the setup instructions."* | Live preview URL and redacted destination evidence remain external release gates; setup docs, secret-free `.env.example`, Drizzle migrations, Jest suite, and source archive are provided. |
| **Technical ownership** | **10%** | *"You can explain a decision, trace a submission and make a small change during a walkthrough."* | Clean modular repo (`SiteVisitForm` -> `/api/enquiries` -> `enquiry.ts` -> `schema.ts`) with zero bloat so any change takes <2 minutes live. |

---

## 2. Line-by-Line Extraction of Every Requirement & Constraint

1. **Geographic & Brand Context:** *"Build a solar website for Goa"* — Suncoast Energy designs and installs rooftop solar for homes and businesses in Goa. Copy must feel genuinely Goan (local utility Goa Electricity Department / GED, GEDA context, monsoon/coastal realities, residential & hospitality/commercial roofs).
2. **Primary Conversion Goal:** *"helps two prospective customers understand their options and request a site visit from a phone."* — Mobile ergonomics and clear audience routing are paramount.
3. **Visuals & Interactivity:**
   - *"Include relevant images of solar systems and the properties they serve."* (Show both the solar array AND the house/commercial building, not abstract graphics alone.)
   - *"Use visuals that help each visitor understand a solar option, and design an interaction that helps them decide what to do next."*
4. **Exactly Three Pages:**
   - **Homepage (`/`):** Help a visitor understand what Suncoast does and find the right starting point for their property.
   - **Residential Solar Page (`/residential-solar-goa`):** Help a homeowner understand (1) rooftop solar, (2) **when battery backup might help**, and (3) **what to prepare for a site visit**.
   - **Commercial or Industrial Solar Page (`/commercial-solar-goa`):** Choose **one specific** commercial or industrial customer type and build the page around the exact questions the **owner or facility manager** asks for that particular property/operation, making it easy to request a site visit.
5. **End-to-End Site-Visit Request:**
   - Available directly **from either customer page**.
   - Required fields: **name**, **contact method**, and **property type** (keep any extra fields optional/auto-filled so mobile friction stays minimal!).
   - Validate on the **server**, handle missing/invalid details gracefully, and show a **clear result** to the visitor.
   - Persist in **persistent storage** (PostgreSQL) or deliver to a **private test inbox** (we will do PostgreSQL primary + optional Resend test inbox!).
6. **Compliance, Privacy & Labeling:**
   - *"Deploy to your own preview URL. Use dummy enquiry details and a test destination you control."*
   - ***"Label illustrative projects or figures, and keep customer details and credentials private."*** — Every sizing figure, savings estimate, or sample scenario MUST be visibly labeled `Illustrative Estimate`.
7. **On-Page SEO Deliverables:**
   - 1 primary search phrase per page + in submission: **page URL, target phrase, and 1-sentence explanation of what that searcher wants**.
   - Descriptive URLs, distinct `<title>`, distinct `<meta description>`, clear `<h1>`, natural copy, internal links.
   - *"We will review the implementation directly."* (View-source SSR HTML matters!)
8. **Effort Cap & Scope Discipline:**
   - *"Suggested effort: 4–6 hours"* + *"If you reach the effort limit, send what works and identify anything unfinished."*
   - **Senior Verdict:** Build the core full-stack path + 3 pages + crisp interactions first before adding nice-to-haves.
9. **Programme Terms Note (Page 2):**
   - Months 1–2: fully remote, **unpaid** training. Months 3–6: performance-based monthly stipend. Post-Month 6: PPO for full-time founding-team role with a **2-month notice period**. (Flagged for your own awareness.)
