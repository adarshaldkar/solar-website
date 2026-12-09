# 06 — Research Findings, Verified Corrections & Open Questions

> **Read this first.** It supersedes anything in docs 00–05 that conflicts with it.

---

## 0. Honesty Log: What Was Verified vs. Not (Audit of My Own Earlier Work)

My first pass at docs 00–05 was written **before I had successfully read the PDF** (the file reader doesn't support PDFs). I have now extracted the PDF text with PyMuPDF and rendered page 1 as an image. Verification result:

| Claim in earlier docs | Status |
|---|---|
| Rubric weights 30/25/20/15/10, deliverables, 3 pages, SEO asks, programme terms | **Verified correct** against PDF text |
| "Colors taken from the PDF letterhead": terracotta `#C8552D`, teal `#16423C`, plaster `#FAF8F4` | **Wrong/unverified.** Real sampled colors are below. Doc 02 is corrected. |
| Specific Goa technical claims (160+ kph wind rating, "3.5–4.5 yr payback", SS316 hardware, JERC details) | **Unverified drafting assumptions.** Do not publish as fact. Must be sourced or labeled illustrative. |
| Idempotency design (doc 03) | **Incomplete.** Research below shows it needs payload-hash check + in-progress state. Corrected in §3. |
| Neon env vars (doc 01) | **Incomplete.** Need a separate direct URL for migrations. Corrected in §4. |

### Real brand tokens (sampled from the PDF)
- Wordmark **SUNCOAST**: orange-to-red gradient, tagline *"Solving Energy. Sustainably."* in dark teal.
- Page title / body ink: **navy-slate `#233B48`** (title also `#113849`).
- Section headings: **deep green `#086957`**.
- Secondary text: `#405460`; hairlines `#E4E7E9`; tints `#E6F0ED` (green wash).
- Orange accent: sample from the logo image (embedded 909×267 image) before final use — I have not extracted its exact hex yet.
- Typography in PDF: a neutral grotesque sans (Helvetica/Arial-like, bold headings).
- **Implication:** the brand is *navy + emerald green + sunrise orange* on white. That is more corporate/clean than the "terracotta on plaster" I proposed. Recommend: white/near-white base, navy ink, green as primary action/heading, orange used sparingly as the sun accent. Reusing Suncoast's own palette shows attention to detail.

---

## 1. Exact Reading of the Brief (extracted text, key phrases)

- "small, live website" — **small**. Quality over breadth. Three pages only.
- "helps **two** prospective customers understand their options and **request a site visit from a phone**" — two personas, mobile.
- "You own the design, copy, structure and technology choices." — decisions will be questioned in the walkthrough.
- "Include relevant images of solar systems **and the properties they serve**" — the photo must show the *property*, not just panels.
- "design **an interaction** that helps them decide what to do next" — at least one real decision tool.
- Homepage: "find the right starting point for their property" → a **router**, not a brochure.
- Residential: three jobs only — understand rooftop solar, **when** battery backup *might* help (balanced, not a hard sell), what to prepare for a visit.
- Commercial: "Choose any commercial or industrial customer… questions the owner or facility manager would ask… for their **particular** property or operation." → one niche, deep.
- Form: "name, contact method and property type" → exactly these three fields are required. Anything else must be optional.
- "Validate on the server, handle missing or invalid details, show a clear result."
- "Save in persistent storage **or** deliver to a private test inbox. A hosted backend or form service is acceptable **if you can explain the integration**." → Explainability beats sophistication.
- "Label illustrative projects or figures, keep customer details and credentials private."
- SEO: one phrase per page; URL + phrase + one-sentence searcher intent in the submission; descriptive URL, distinct title, meta description, clear main heading, internal links, "write naturally".
- "If you reach the effort limit, **send what works and identify anything unfinished**." → Scope discipline is explicitly rewarded; documenting unfinished work is acceptable.
- "We will review the implementation directly." → They will open the code and the live site; view-source SEO matters.

---

## 2. Landscape Research: Similar / Open-Source Projects

Web search results (summarized; source links were redirect URLs, so treat as pointers to verify):

### 2.1 What exists
| Type | Examples found | Takeaway for us |
|---|---|---|
| Solar website templates (Next.js) | `themixlyweb/nextjs-solar-panel-website-template` ("Solario") | Layout-only templates, no real backend, generic look. Fine for inspiration, **not** for reuse: the brief asks what *you* built, and templates look generic. |
| Solar CRM / workflow | `Hocine-Bec/solaris` | Shows the back-office side (lead → survey → install). Useful for status model naming (`new → contacted → scheduled`). Out of scope to build. |
| Lead-gen starters | ixartz **Next.js Boilerplate**, official Next.js SaaS starter | Heavy (auth, i18n, Stripe). Over-scoped for a 3-page site. Borrow only conventions (Zod + Drizzle + Jest + Playwright). |
| Form services | Formspree, Web3Forms, Getform, Formsubmit | Explicitly allowed by the brief. Valid fallback if the DB path stalls. |

**Finding:** I did not find a polished open-source project that is both Goa/India-specific and implements an end-to-end idempotent site-visit flow. That gap is the opportunity: a small, well-explained, genuinely local build will stand out against template-based submissions.

### 2.2 Pattern research: what top solar sites do (search summary)
- Residential: localized headline, one primary CTA, real installation photos, plain-English education.
- Calculator UX: progressive steps, **slider for monthly bill** (not a blank box), show an immediate result *before* asking for contact details, then capture lead.
- Commercial: ROI/payback/depreciation focus; **sector-specific** content; dual CTA (audit vs. guide).
- Mobile: numeric keypad for phone/bill fields, large tap targets, fast load (compress images, lazy-load).
- Trust: certifications, warranties, real reviews. **We have none to claim** → we must not fabricate; use transparent specs and "illustrative" labeling instead.
- Post-submit: offer next step (what to prepare / expected call-back time).

### 2.3 Goa domain research (web search; **verify before publishing**)
- Nodal agency: **GEDA** (Goa Energy Development Agency); utility: **Goa Electricity Department (GED)**. Portal reported as `goasolar.in`.
- Central **PM Surya Ghar: Muft Bijli Yojana** residential subsidy (reported): ₹30,000 per kW up to 2 kW, capped at ₹78,000 for 3 kW and above.
- Goa state top-up reported (up to ~50% of benchmark for ≤10 kWp). **Numbers vary by source; one result was an installer blog.** Treat as unverified.
- Net metering via bi-directional meter; export units adjusted against consumption.
- Vendor must be **GEDA-empanelled**; modules must meet **ALMM/DCR** for subsidy eligibility.
- Reported irradiance ~5.0–5.5 kWh/m²/day; payback 2–4 years residential (installer-sourced, unverified).
- **Content risk:** Subsidy rules change. The page should say "subsidy availability and amounts depend on current government schemes — we confirm at the site visit" instead of printing hard figures, unless we cite an official source and date.
- **Action:** before coding, fetch official pages (pmsurya­ghar.gov.in, GEDA, GED) and pin the facts we use, each with a source line in a `CONTENT_SOURCES.md`.

### 2.4 Free data sources for the sizing estimator (from my knowledge; not yet verified live)
- **PVGIS** (EU JRC) covers India, free API; **NREL PVWatts** also usable. For a 4–6 h task a **static yield constant** (e.g., ~4 kWh/kWp/day, clearly labeled as an assumption) is simpler and honest; no external API dependency to fail during review.
- Rule of thumb to implement and label: ~1 kW ≈ 10 m² (~100 sq ft) of shadow-free roof. Verify before use.

---

## 3. Corrected Idempotency Design (from research)

Research (Stripe-style pattern, Postgres `ON CONFLICT`) adds requirements my first version missed:

1. **Key transport:** `Idempotency-Key` header, client-generated **UUIDv4**.
2. **Payload fingerprint:** store `request_hash` = SHA-256 of canonicalized JSON (sorted keys). Same key + different body → **422** `idempotency_key_reused`. Without this, a stale key silently drops a *different* enquiry.
3. **States:** `processing` → `completed`. Concurrent duplicate while `processing` → **409** with `Retry-After`; after completion → replay stored response (**200**, `deduplicated: true`).
4. **Replay stores the original response** (status + body) so the retry returns the same reference code.
5. **Stale locks:** a `processing` row older than ~5 min may be reclaimed (crash safety).
6. **Retention:** idempotency records pruned after 24–48 h (cron/Vercel Cron). Lead rows are kept.
7. **Scoping:** brief has no user accounts, so scope key by `(key)` globally plus hashed IP is overkill; note the limitation in the README.
8. **Simplification decision:** for a lead form we can keep the key **on the enquiry row** (`UNIQUE idempotency_key` + `request_hash` + stored `reference_code`) instead of a separate table. Fewer moving parts, still correct: insert `ON CONFLICT DO NOTHING`, then read the row; compare hash. A separate table is the Day-2 path if more endpoints need idempotency.

> **Pitfall:** `ON CONFLICT DO NOTHING RETURNING` returns zero rows on conflict, so a follow-up `SELECT` is required. With the Neon **HTTP** driver, multi-statement interactive transactions are not available; the single-statement upsert + select is fine.

---

## 4. Corrected Neon / Vercel Setup (from research)

- Two URLs: **pooled** (`-pooler` host, PgBouncer transaction mode) for the app; **direct** for migrations/seeds.
- Env vars: `DATABASE_URL` (pooled), `DIRECT_URL` (migrations only).
- Driver: `@neondatabase/serverless` + `drizzle-orm/neon-http` (stateless, ideal on Vercel). Use the WebSocket driver only if interactive transactions are needed.
- Don't run migrations through the pooler (prepared-statement errors).
- Neon branching: preview deployments can use a separate DB branch so test data never touches production.
- Build-time pitfall: don't instantiate the DB client at import in a way that crashes `next build` when env vars are absent; create it lazily.
- Region: pick Neon **ap-south-1 (Mumbai)** if available on the account, and align the Vercel function region (`bom1`).
- **Updated env var list:** `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY` (opt), `ENQUIRY_NOTIFY_EMAIL` (opt), `ADMIN_VIEW_TOKEN` (opt), `RATE_LIMIT_SALT` (opt).

---

## 5. Over-Engineering Check (Re-Audit of Docs 00–05)

Honest view as a senior engineer: the first docs listed more than a "small" site needs.

| Item | Verdict |
|---|---|
| Upstash Redis rate limiter | **Cut.** Use a Postgres-backed check (count recent rows by `ip_hash`/`contact_value` in last 10 min) using the existing index. One less service. |
| Outbox/queue, CRM, WhatsApp | **Day-2 only** (keep as the "one improvement" answer). |
| Sharding/partitioning | **Document only.** Do not implement. Explain it in the walkthrough as a design-for-growth note. |
| Separate admin dashboard | **Cut.** Provide a token-protected `GET /api/enquiries` or just screenshot the Neon SQL console for proof. |
| Playwright + Jest | Use Jest for validation/sizing/route tests and Playwright for browser flows; real-database verification is a separate opt-in check. |
| JSON-LD | Keep `LocalBusiness` on home; FAQPage only if the FAQ is visible. Google restricts FAQ rich results, so value is small; low priority. |
| Fit Finder + Residential Advisor + Commercial Explorer + Power Flow diagram | **Too many.** Scope plan: **one great tool per customer page** (Residential: bill + outage → recommendation; Commercial: niche explorer) and a **2-tap router** on the homepage (not a separate calculator). Power-flow SVG is the single key visual. |

Because "send what works and identify anything unfinished" is allowed, ship the core path first, then polish.

---

## 6. Open Questions for You (decisions needed)

1. **Commercial niche:** hotels/resorts vs. industrial (Verna/Kundaim) vs. **cold storage / seafood processing / fish-processing units** (strong Goa-specific, high daytime load) vs. **schools/hospitals**. Which fits the story you can defend best?
2. **Imagery:** real photos need licensing/attribution. Options: Unsplash/Pexels (free; check each image is genuinely a rooftop solar install in a tropical/Indian setting), AI-generated (must disclose in handover note; risk of looking fake), or illustrative SVG/isometric drawings of Goan homes. I recommend **real stock photos + custom SVG diagrams**, honestly disclosed.
3. **Contact method field:** one input with a Phone/WhatsApp vs Email toggle (my plan), or phone required + email optional?
4. **Email notification:** do you have a Gmail/test inbox to use with Resend? If not, DB-only plus a token-protected read endpoint.
5. **Stack comfort:** are you fluent in Next.js/TypeScript? The walkthrough rewards what *you* can explain; if you prefer another stack (e.g., React + Express/FastAPI) we should weigh that.
6. **AI disclosure:** the brief asks you to list AI tools used. Plan to disclose honestly.
7. **Deadline:** unknown (in the invitation email). Affects how much polish we plan.
