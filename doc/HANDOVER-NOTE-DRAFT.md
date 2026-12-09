# Submission Email & Handover Note (Draft — Verify Before Sending)

> **Not ready to send:** Complete deployment, attach redacted database-delivery evidence, replace every `<...>` placeholder, confirm actual time spent and personal contribution, and check that all service/tool disclosures are accurate. Never paste secrets into this document.

---

## Subject: Suncoast Energy | Full Stack Web Developer Round 2 Submission

Hi Suncoast Energy Team,

Please find my Round 2 submission for the Goa rooftop solar website below.

### 1. Live Preview & Dummy Enquiry Verification
- **Live Preview URL:** `<https://your-suncoast-preview.vercel.app>`
- **How to submit a dummy enquiry:**
  1. Open `<https://your-suncoast-preview.vercel.app/residential-solar-goa>` or `<https://your-suncoast-preview.vercel.app/commercial-solar-goa>` on a phone or desktop browser.
  2. Optionally adjust the **Goa Home Solar & Battery Advisor** (or **Hospitality Load Explorer**) and tap **Pre-fill / Attach** to carry sizing context into the form.
  3. **Invalid input check:** Entering `"A"` as name and `"123"` as phone returns inline `422` validation errors without submitting.
  4. **Valid dummy submission:** Enter Name `Rohan Naik (Test)`, select `Phone / WhatsApp` and enter `9823000001` (or switch to `Email`), choose a property type, and tap **Request Free Goa Site Visit**. A confirmation ticket (`SC-2026-XXXX`) appears immediately, and double-tapping retries safely via `Idempotency-Key` without creating duplicate records.
- **Destination Proof Attached:** `<Attach a redacted screenshot of the dummy row in the Neon test database. The live persistence and idempotent-retry test passed locally; the screenshot still needs to be attached.>` *(Note: local UI walkthrough recordings are included in `doc/proofs/suncoast-walkthrough-mobile.mp4` and `doc/proofs/suncoast-walkthrough-desktop.mp4`.)*

### 2. Source & Setup
- **Source Code:** `<GitHub repo link with reviewer access OR attached suncoast-energy-goa-source.zip>`
- **Run & Deploy Instructions:**
  1. `npm install`
  2. Copy `.env.example` to `.env.local` and set the required environment variables (never committed).
  3. `npm run db:migrate` (applies the checked-in Drizzle migrations to Neon using `DIRECT_URL`).
  4. `npm test` (44 Jest unit & backend API tests), `npm run test:e2e:live` with `RUN_LIVE_ENQUIRY_E2E=1` for real persistence verification, and `npm run build && npm run start` (or `npm run dev`).
  5. **Deploy:** Connect repository to Vercel (or run `vercel --prod`) and configure the same environment variables in Vercel Project Settings. Verify `GET /api/health` returns `200 { ok: true, db: "connected" }`.
- **Configuration Variable Names (no secret values):**
  - `DATABASE_URL` (Neon pooled `-pooler` PostgreSQL connection string)
  - `DIRECT_URL` (Neon direct PostgreSQL connection string for Drizzle migrations)
  - `NEXT_PUBLIC_SITE_URL` (canonical site URL)
  - `RATE_LIMIT_SALT` (salt for privacy-safe SHA-256 IP hashing)
  - `RESEND_API_KEY` *(optional, private test inbox email alert)*
  - `ENQUIRY_NOTIFY_EMAIL` *(optional, test email inbox you control)*
  - `ADMIN_VIEW_TOKEN` *(optional, bearer token for masked `GET /api/enquiries` verification readout)*

### 3. Short Handover Note

#### Keyword Choices (URL · Target Phrase · Searcher Intent)
1. **`/`** · **`rooftop solar company in goa`**
   - *Searcher intent:* The searcher wants a trusted local solar installer in Goa to understand their options and choose the right starting path for their home or business property.
2. **`/residential-solar-goa`** · **`home rooftop solar with battery backup goa`**
   - *Searcher intent:* A Goa homeowner wants to understand how rooftop solar lowers monthly GED electricity bills, when adding battery backup helps during grid outages, and what to prepare before a site visit.
3. **`/commercial-solar-goa`** · **`solar installation for hotels and resorts in goa`**
   - *Searcher intent:* A Goa boutique hotel or resort owner or facility manager wants to assess whether rooftop solar can offset daytime AC and diesel generator costs without roof leaks or guest disruption.

#### Time Spent
- **<Enter your actual time spent>**. Do not use an estimate unless it reflects your own tracked effort.

#### What I Personally Built
- Full-stack Next.js App Router application (`src/app/`, `src/components/`, `src/server/`, `src/lib/`) styled with Suncoast's brand palette (`#113849`, `#086957`, `#F29430` → `#EC522E`) extracted from the assignment brief.
- Site-visit backend (`POST /api/enquiries`, `GET /api/health`, token-gated `GET /api/enquiries`) with shared Zod validation, Indian E.164 phone/email normalization, PostgreSQL sliding-window rate checks, `Idempotency-Key` + SHA-256 payload fingerprinting (`ON CONFLICT`), Drizzle ORM schema with indexes and database check constraints, and best-effort Resend notification after persistence. The notification attempt is awaited; failure does not roll back a saved enquiry.
- Mobile-first (`390px`) interactive tools: Homepage 2-tap property finder, Residential bill/outage/roof sizing advisor + interactive Grid-Tied vs. Hybrid outage power-flow SVG schematic + visit-prep checklist, and Commercial hospitality load explorer + owner/facility-manager Q&A accordion.
- Automated **Jest** suite (44 tests passed), **Playwright** desktop & mobile E2E suite (8 passed; the opt-in live test is skipped by default), plus a separately passing live Neon test for persistence, retry deduplication, and masked record verification.

#### Templates, AI Tools & Services Used
- **Frameworks & Libraries:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, Drizzle ORM, Zod, Lucide React, Jest, Playwright.
- **Services:** Neon Serverless PostgreSQL, Vercel, Resend.
- **Photography:** Creative Commons rooftop solar & property photographs from Wikimedia Commons (`CC BY 4.0` / `CC BY-SA 4.0`, attributed in `README.md` and site footer; no AI-generated images used).
- **AI Assistance:** Used an AI coding assistant for architecture planning, component/test scaffolding, and copy refinement, with all sizing math, validation rules, and browser flows verified via Jest and Playwright.

#### One Improvement Prioritized Before Public Launch (and Why)
- **Move post-submission alerts into a durable transactional outbox/queue with CRM & WhatsApp Business webhook delivery, paired with verified local Goa case studies and exact GEDA/GED tariff slabs:**
  - *Why:* Currently, Resend notification runs inline after the Postgres commit, so transient email errors mark `notification_status = 'failed'` without automatic background retries. A durable outbox + instant WhatsApp/CRM routing prevents warm local leads from going cold, and replacing illustrative sizing estimates with verified Goa projects and official tariff tables builds stronger homeowner and hotelier trust at launch.

#### Unfinished / Pending Items
- **Live preview and submission evidence:** Deployment and the preview URL are still pending. Attach a redacted screenshot of the verified dummy row from Neon and finalize the actual time spent, personal contribution, and any disclosure details that need your confirmation. Standard Playwright success flows use mocked API responses; the opt-in live Neon test has passed locally.
