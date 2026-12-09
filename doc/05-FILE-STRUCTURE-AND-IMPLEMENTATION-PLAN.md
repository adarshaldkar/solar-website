# 05 — File & Folder Structure, Implementation Plan & Handover Checklist

> **Detailed Execution & Proof Gates:** See [`doc/phases.md`](./phases.md) for the exact Phase 0–6 execution plan with **Jest** + **Playwright** test suites and mandatory visual/terminal proof gates after every phase.
>
> **Detailed Backend & Frontend Block Diagrams + Complete File Tree:** See [`doc/07-BACKEND-SYSTEM-DESIGN-AND-BLOCK-DIAGRAMS.md`](./07-BACKEND-SYSTEM-DESIGN-AND-BLOCK-DIAGRAMS.md).

---

## 1. Repository File & Folder Structure

```text
suncoast-energy-goa/
├── doc/                                   # Requirements audit, system design, SEO & research docs
│   ├── 00-REQUIREMENTS-AUDIT.md
│   ├── 01-TECH-STACK-AND-TOOLS.md
│   ├── 02-UI-UX-AND-ANTI-AI-SLOP-DESIGN.md
│   ├── 03-SYSTEM-DESIGN-AND-ARCHITECTURE.md
│   ├── 04-SEO-AND-CONTENT-STRATEGY.md
│   ├── 05-FILE-STRUCTURE-AND-IMPLEMENTATION-PLAN.md
│   └── 06-RESEARCH-FINDINGS-AND-CORRECTIONS.md
│
├── public/
│   ├── images/                            # Curated local Goa-context solar & property images
│   └── favicon.svg                        # Suncoast mark
│
├── src/
│   ├── app/
│   │   ├── layout.tsx                     # Fonts, Suncoast metadata base, SiteHeader, SiteFooter
│   │   ├── globals.css                    # Suncoast palette tokens (#113849, #086957, #F29430/#EC522E)
│   │   ├── page.tsx                       # Page 1: Homepage (`/`)
│   │   ├── residential-solar-goa/
│   │   │   └── page.tsx                   # Page 2: Residential Solar (`/residential-solar-goa`)
│   │   ├── commercial-solar-goa/
│   │   │   └── page.tsx                   # Page 3: Commercial / Industrial (`/commercial-solar-goa`)
│   │   ├── sitemap.ts                     # Dynamic XML sitemap
│   │   ├── robots.ts                      # Search engine directives
│   │   └── api/
│   │       ├── health/route.ts            # GET /api/health (app + DB readiness probe)
│   │       └── enquiries/route.ts         # POST /api/enquiries (+ optional token-gated GET for test proof)
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── SiteHeader.tsx             # Mobile-first nav + Suncoast brand mark
│   │   │   └── SiteFooter.tsx             # Internal links + Goa contact info + illustrative disclaimer
│   │   ├── interactive/
│   │   │   ├── HomeStartingPointFinder.tsx # Homepage 2-tap property/goal triage router
│   │   │   ├── ResidentialAdvisor.tsx     # Bill slider + outage + roof -> Grid-Tied vs Hybrid + Battery
│   │   │   ├── PowerFlowDiagram.tsx       # Custom SVG diagram (Grid-Tied vs Hybrid Battery flow)
│   │   │   ├── VisitPrepChecklist.tsx     # Interactive "What to prepare for a site visit" checklist
│   │   │   ├── CommercialExplorer.tsx     # Interactive commercial load & backup explorer
│   │   │   └── FacilityFaqAccordion.tsx   # Owner & facility manager Q&A accordion
│   │   └── forms/
│   │       └── SiteVisitForm.tsx          # Mobile-first form (Idempotency-Key, 422 inline errors, confirmation)
│   │
│   ├── db/
│   │   ├── index.ts                       # Lazy Neon HTTP Drizzle client (`DATABASE_URL` pooled)
│   │   ├── schema.ts                      # `site_visit_enquiries` table + constraints + 6 indexes
│   │   └── migrations/                    # Versioned SQL migrations generated via `drizzle-kit`
│   │
│   └── lib/
│       ├── validation/
│       │   └── enquiry.ts                 # Shared Zod schema + Indian/E.164 phone & email normalization
│       ├── calculators/
│       │   └── solarSizing.ts             # Pure deterministic illustrative sizing logic (unit-tested)
│       ├── security/
│       │   ├── hash.ts                    # Canonical JSON SHA-256 request hash + salted IP hash
│       │   └── rateLimit.ts               # Postgres sliding-window rate check (`ip_hash`, `contact_value`)
│       ├── notifications/
│       │   └── resend.ts                  # Non-blocking email alert to private test inbox
│       └── ids.ts                         # UUIDv7 generator + `SC-XXXX` ticket code generator
│
├── tests/
│   └── unit/
│       ├── enquiryValidation.test.ts      # Phone/email edge cases, invalid payloads, normalization
│       ├── solarSizing.test.ts            # Sizing boundaries & battery recommendation rules
│       └── enquiriesRoute.test.ts         # 201 create, 200 idempotent replay, 422 hash mismatch, 409 lock, 429 rate limit
│
├── .env.example                           # Variable names ONLY (`DATABASE_URL`, `DIRECT_URL`, etc.)
├── drizzle.config.ts                      # Uses `DIRECT_URL` for migrations
├── next.config.ts
├── package.json
└── README.md                              # Setup, env var names, migration, test, and Vercel deploy guide
```

---

## 2. Step-by-Step Build Plan (Tuned to 4–6 Hours)

1. **Phase 1 — Scaffold & Database (45 min):**
   - Initialize Next.js App Router + TypeScript + Tailwind v4.
   - Configure Drizzle + Neon (`DATABASE_URL` pooled runtime, `DIRECT_URL` migrations) and push `site_visit_enquiries` schema.
   - Add `/api/health` and `.env.example`.
2. **Phase 2 — Core Domain Logic & API Endpoint (75 min):**
   - Implement `src/lib/validation/enquiry.ts`, `src/lib/ids.ts`, `src/lib/security/hash.ts`, `src/lib/security/rateLimit.ts`, and `src/lib/calculators/solarSizing.ts`.
   - Implement `POST /api/enquiries` (honeypot, UUID idempotency key, Zod 422, canonical hash mismatch 422, processing 409, idempotent replay 200, Postgres rate limit 429, Resend alert).
   - Write & run the Jest suite to verify validation and backend edge cases.
3. **Phase 3 — Visual System & Assets (45 min):**
   - Configure Suncoast exact colors (`#113849`, `#086957`, `#F29430`–`#EC522E`, `#E6F0ED`) & fonts (`Plus Jakarta Sans`, `Inter`).
   - Source/prepare crisp property+solar photos + build custom SVG `PowerFlowDiagram`.
4. **Phase 4 — 3 SEO Pages & Interactive Flows (90 min):**
   - Build `/` (Homepage router + 2-tap finder), `/residential-solar-goa` (Advisor + Diagram + Prep Checklist + Form), and `/commercial-solar-goa` (Commercial Explorer + Facility Manager Q&A + Form).
   - Ensure unique `<title>`, `<meta description>`, `<h1>`, canonical URL, internal links, and `Illustrative Estimate` disclaimers.
5. **Phase 5 — Mobile QA, Production Deploy & Submission Proof (45 min):**
   - Test mobile `390x844` responsiveness, invalid input states, valid phone/email submission, and double-tap idempotency.
   - Deploy to Vercel + Neon, run dummy enquiry, capture redacted proof screenshot (Neon DB row + Resend test email), and write `README.md` + Handover Note.

---

## 3. Submission Deliverables Checklist (Mapped to Page 2 of PDF)

- [ ] **1. Live Preview:**
  - Deployed HTTPS URL + clear instructions to test a dummy enquiry (e.g., `"Aarav Naik (Test)"`, `"9823000001"`).
  - Redacted screenshot or short recording showing the test enquiry stored in Neon PostgreSQL / received in private test inbox (secrets and personal info redacted).
- [ ] **2. Source & Setup:**
  - GitHub repository link with reviewer access (or source archive).
  - `README.md` with install, DB push, test, and deploy commands + list of environment variable **names only** (`DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SITE_URL`, `RATE_LIMIT_SALT`, optional `RESEND_API_KEY`, `ENQUIRY_NOTIFY_EMAIL`, `ADMIN_VIEW_TOKEN`).
- [ ] **3. Short Handover Note:**
  - Three keyword choices (Page URL + primary search phrase + 1-sentence searcher intent).
  - Actual time spent.
  - What you personally built.
  - Any templates, AI tools, image sources, or services used.
  - **One improvement prioritized before public launch & why:**
    > *Example:* **"Decouple third-party notifications (Resend + WhatsApp Business / CRM webhook) into a durable transactional outbox/queue (`outbox_events` + cron/QStash) and replace illustrative sizing constants with verified GEDA/GED tariff slabs — because local solar leads decay quickly without instant CRM/WhatsApp routing, and verified local case studies convert better than illustrative estimates."**
