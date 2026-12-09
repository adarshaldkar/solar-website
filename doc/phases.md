# Build Phases, Automated Testing & Proof-Gated Execution Plan (`phases.md`)

> **Operating Rule:** We build **one phase at a time**. A phase is **NOT complete** until its commands, **Jest** / **Playwright** tests, and **visual/terminal proof outputs** (saved under `doc/proofs/` and shown directly in chat) pass cleanly.

---

## Testing Strategy Overview (Jest + Playwright)

| Tool | What It Tests | Why Chosen Over Alternatives |
|---|---|---|
| **Jest** | Pure domain logic (`enquiry.ts`, `solarSizing.ts`, `hash.ts`, `ids.ts`), backend `enquiryService.ts` idempotency state machine, and `POST /api/enquiries` route handler (`201`, `200`, `202`, `400`, `409`, `422`, `429`) | Industry-standard for Next.js unit + API handler testing; runs in ~2 seconds with clean per-test pass tables. |
| **Playwright** | Real browser rendering on **Desktop (`1280x800`)** and **Mobile (`390x844`)** viewports: SEO `<title>` / `<meta>` / `<h1>` / internal links, interactive advisors, real form validation errors, real end-to-end submission, and **automated PNG screenshot proof** | Faster, less flaky, and natively captures mobile viewport screenshots + network trace compared to Selenium WebDriver setup overhead. |

---

## Phase 0 — Project Bootstrap & Environment Verification

### Goal
Initialize a clean Next.js App Router + TypeScript + Tailwind CSS v4 project with Jest and Playwright wired up before writing feature code.

### Files Created
- `package.json`, `tsconfig.json`, `next.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`
- `.env.example` (names only: `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SITE_URL`, `RATE_LIMIT_SALT`, `RESEND_API_KEY`, `ENQUIRY_NOTIFY_EMAIL`, `ADMIN_VIEW_TOKEN`)
- `jest.config.ts`, `playwright.config.ts`

### Verification & Proof Gate (Phase 0)
- Run: `npm run typecheck` and `npm run build`
- Run: `npx jest --version` and `npx playwright --version`
- **Proof shown to user:** Terminal output showing clean Next.js build + Jest & Playwright ready.

---

## Phase 1 — Backend Data Layer: PostgreSQL Schema, Migrations & Health Probe

### Goal
Establish the Neon PostgreSQL schema (`site_visit_enquiries`), all 6 purposeful indexes, Drizzle ORM client (`DATABASE_URL` pooled runtime, `DIRECT_URL` migrations), repository layer, and `/api/health`.

### Files Created
- `drizzle.config.ts`
- `src/server/db/index.ts` (lazy Neon HTTP Drizzle getter)
- `src/server/db/schema.ts` (`site_visit_enquiries` table + constraints + 6 indexes)
- `src/server/repositories/enquiryRepo.ts`
- `src/app/api/health/route.ts`

### Verification & Proof Gate (Phase 1)
1. Push schema to Neon PostgreSQL: `npx drizzle-kit push` (or generate migration + migrate).
2. Inspect indexes in Neon SQL (`SELECT indexname, indexdef FROM pg_indexes WHERE tablename = 'site_visit_enquiries';`).
3. Start dev server and probe `GET /api/health`.
- **Proof shown to user:**
  - `drizzle-kit` migration output
  - SQL output listing all 6 created indexes on `site_visit_enquiries`
  - `GET /api/health` JSON response (`200 { ok: true, db: "connected" }`)

---

## Phase 2 — Backend Core Engine: Validation, Idempotency, Rate Guard, Notifications & Jest Suite

### Goal
Build the complete, production-hardened backend enquiry pipeline and prove every success & failure path with automated **Jest** tests + live `curl`/HTTP checks against the real Neon DB.

### Files Created
- `src/lib/ids.ts` (UUIDv7 + `SC-XXXX` reference generator)
- `src/lib/security/hash.ts` (canonical JSON SHA-256 + salted IP hash)
- `src/lib/logger.ts` (PII-masked structured logger)
- `src/lib/validation/enquiry.ts` (Zod schemas + Indian/E.164 phone & email normalization)
- `src/lib/calculators/solarSizing.ts` (pure illustrative Goa residential & commercial sizing helpers)
- `src/server/notifications/enquiryNotifier.ts` (best-effort Resend notification after persistence; request awaits the attempt)
- `src/server/services/enquiryService.ts` (honeypot, rate check, `ON CONFLICT` idempotency state machine, stale lock reclaim)
- `src/app/api/enquiries/route.ts` (`POST /api/enquiries` + token-gated `GET /api/enquiries`)
- `tests/jest/validation.test.ts`
- `tests/jest/solarSizing.test.ts`
- `tests/jest/hashAndIds.test.ts`
- `tests/jest/enquiryServiceAndRoute.test.ts`

### Verification & Proof Gate (Phase 2)
1. Run full Jest suite: `npm test` (verifying `201`, `200` idempotent replay, `422` bad input, `422` idempotency payload mismatch, `409` concurrent lock, `429` rate limit, `202` honeypot drop, and sizing edge cases).
2. Run the opt-in live HTTP integration check against a configured test DB (`npm run test:e2e:live`):
   - Invalid submission -> inspect `422` field error JSON.
   - Valid dummy submission -> inspect `201` `{ ok: true, referenceCode }` + verify row persisted in Neon DB + Resend test inbox (if configured).
   - Exact duplicate retry with same `Idempotency-Key` -> inspect `200 { deduplicated: true }` + confirm still only **1 row** in Postgres!
- **Proof shown to user:**
  - Full Jest test runner output (0 failed)
  - Captured `POST /api/enquiries` responses (`422`, `201`, `200` deduplicated)
  - Masked `GET /api/enquiries` verification confirms the row exists and retries do not duplicate it

---

## Phase 3 — Brand Design System, Visual Assets & Layout Shell

### Goal
Implement Suncoast's verified PDF palette (`#113849`, `#233B48`, `#086957`, `#E6F0ED`, `#F29430` → `#EC522E`), typography (`Plus Jakarta Sans` + `Inter`), mobile-first header/footer, custom `PowerFlowDiagram` SVG, and curated property+solar imagery.

### Files Created
- `public/images/*` & `public/favicon.svg`
- `src/app/globals.css` & `src/app/layout.tsx`
- `src/components/layout/SiteHeader.tsx`
- `src/components/layout/SiteFooter.tsx`
- `src/components/layout/Breadcrumb.tsx`
- `src/components/interactive/PowerFlowDiagram.tsx`

### Verification & Proof Gate (Phase 3)
- Run `npm run typecheck` and `npm run build`
- Capture **Playwright screenshot** of header, footer, and SVG diagram on mobile (`390x844`) & desktop (`1280x800`) to confirm zero horizontal overflow and sharp contrast.
- **Proof shown to user:** Build output + visual screenshots in `doc/proofs/`.

---

## Phase 4 — All 3 SEO Pages, Interactive Decision Tools & Mobile Form Integration

### Goal
Build the 3 pages (`/` Homepage, `/residential-solar-goa`, `/commercial-solar-goa`), connect the interactive decision advisors directly to `SiteVisitForm.tsx`, and wire up `sitemap.ts`, `robots.ts`, and JSON-LD.

### Files Created
- `src/app/page.tsx` + `src/components/interactive/HomeStartingPointFinder.tsx`
- `src/app/residential-solar-goa/page.tsx` + `ResidentialAdvisor.tsx` + `VisitPrepChecklist.tsx`
- `src/app/commercial-solar-goa/page.tsx` + `CommercialExplorer.tsx` + `FacilityFaqAccordion.tsx`
- `src/components/forms/SiteVisitForm.tsx`
- `src/app/sitemap.ts` & `src/app/robots.ts`

### Verification & Proof Gate (Phase 4)
1. Inspect SSR HTML (`curl`) on all 3 routes to verify distinct `<title>`, `<meta name="description">`, single `<h1>`, canonical tags, internal links, and `Illustrative Estimate` disclaimers.
2. Run **Playwright E2E suite** (`npx playwright test`) across Desktop + Mobile (`390x844`):
   - `seo-and-navigation.spec.ts` (metadata + internal links across all 3 pages)
   - `residential-flow.spec.ts` (adjust bill/outage -> pre-fill form -> trigger invalid error -> submit valid dummy enquiry -> confirm `SC-XXXX` reference)
   - `commercial-flow.spec.ts` (explore commercial load -> expand FAQ -> submit valid dummy enquiry -> confirm `SC-XXXX` reference)
   - Standard browser-flow success is mocked and verifies form handling only; it is not DB proof.
   - `live-enquiry.spec.ts` is an opt-in real-database test that verifies persistence and idempotent retry.
- **Proof shown to user:**
  - Playwright test report output
  - **Screenshots saved in `doc/proofs/`** of Homepage, Residential (mobile), Commercial (mobile), inline validation error state, and successful booking confirmation!

---

## Phase 5 — Production Deployment (Vercel + Neon) & Live Verification

### Goal
Deploy to a live HTTPS Vercel preview URL, configure production environment variables, run live smoke tests against the deployed site, and capture redacted submission proof.

### Verification & Proof Gate (Phase 5)
1. Deploy to Vercel (`vercel --prod` or GitHub integration) with `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SITE_URL`, `RATE_LIMIT_SALT`, and optional `RESEND_API_KEY` + `ENQUIRY_NOTIFY_EMAIL`.
2. Run Playwright smoke check or live browser test against the **deployed HTTPS URL** on mobile viewport (`390x844`).
3. Submit one clean dummy enquiry on the live URL and verify it lands in production Neon DB (and test inbox if enabled).
- **Proof shown to user:**
  - Live HTTPS Preview URL
  - Redacted screenshot of dummy enquiry stored in Neon DB / received in private test inbox
  - Passing live `/api/health` output

---

## Phase 6 — Final Audit, `README.md` & Submission Handover Package

### Goal
Ensure a clean repo with zero secrets, clear setup instructions, and a complete handover note matching Page 2 of the assignment PDF.

### Files Created / Updated
- `README.md` (local setup, env var names only, DB push, Jest + Playwright commands, Vercel deployment steps, walkthrough tracing guide)
- `doc/HANDOVER-NOTE-DRAFT.md` (ready-to-send submission email covering 3 keyword choices + intent sentences, time spent, what was personally built, tools/AI/image attributions, and the #1 pre-launch improvement + rationale)

### Verification & Proof Gate (Phase 6)
- Fresh secret scan (`git diff` / grep check confirming zero API keys or DB URLs in committed files)
- Final `npm test && npm run build && npx playwright test` full green run
- **Proof shown to user:** Final test summary and a handover draft. Do not send the draft until the live URL, destination evidence, source access, actual time, and personal/tool disclosures are verified.
