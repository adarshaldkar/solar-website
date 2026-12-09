# Submission Email & Handover Note (Draft — Verify Before Sending)

> **Before sending:** Confirm actual time spent and personal contribution, review all service/tool disclosures, and send this note with the source repository and proof. Never paste secrets into this document.

---

## Subject: Suncoast Energy | Full Stack Web Developer Round 2 Submission

Hi Suncoast Energy Team,

Please find my Round 2 submission for the Goa rooftop solar website below.

### 1. Live Preview & Dummy Enquiry Verification
- **Live Preview URL:** https://solar-website-virid-sigma.vercel.app/
- **How to submit a dummy enquiry:**
  1. Open `<https://your-suncoast-preview.vercel.app/residential-solar-goa>` or `<https://your-suncoast-preview.vercel.app/commercial-solar-goa>` on a phone or desktop browser.
  2. Optionally adjust the **Goa Home Solar & Battery Advisor** (or **Hospitality Load Explorer**) and tap **Pre-fill / Attach** to carry sizing context into the form.
  3. **Invalid input check:** Entering `"A"` as name and `"123"` as phone returns inline `422` validation errors without submitting.
  4. **Valid dummy submission:** Enter Name `Rohan Naik (Test)`, select `Phone / WhatsApp` and enter `9823000001` (or switch to `Email`), choose a property type, and tap **Request Free Goa Site Visit**. A confirmation ticket (`SC-2026-XXXX`) appears immediately, and double-tapping retries safely via `Idempotency-Key` without creating duplicate records.
- **Destination Proof Attached:** [Redacted live enquiry persistence proof](./proofs/live-enquiry-database-proof.png). The deployed test passed: the enquiry was accepted, an idempotent retry was deduplicated, and exactly one masked database record was verified. *(UI walkthrough recordings are also included in `doc/proofs/suncoast-walkthrough-mobile.mp4` and `doc/proofs/suncoast-walkthrough-desktop.mp4`.)*

### 2. Source & Setup
- **Source Code:** https://github.com/adarshaldkar/solar-website
- **Download source ZIP:** https://github.com/adarshaldkar/solar-website/archive/refs/heads/main.zip *(Use this link instead of attaching the ZIP to Gmail.)*
- **Run & Deploy Instructions:**
  1. `npm install`
  2. Copy `.env.example` to `.env.local` and set the required environment variables (never committed).
  3. `npm run db:migrate` (applies the checked-in Drizzle migrations to Neon using `DIRECT_URL`).
  4. `npm test` (49 Jest unit & backend API tests), `npm run test:e2e:live` with `RUN_LIVE_ENQUIRY_E2E=1` for real persistence verification, and `npm run build && npm run start` (or `npm run dev`).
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
- `<Describe the parts you personally implemented and explain any work completed with AI assistance; do not claim assisted work as entirely your own.>`
- The submitted application includes the Next.js pages, interactive solar guides, enquiry API, Neon persistence, validation/idempotency controls, and responsive browser tests.
- Verification completed: **49 Jest tests passed**, **8 desktop/mobile Playwright tests passed** (2 opt-in skips in the standard suite), production build/typecheck/lint passed, migrations applied, and the separate deployed Neon persistence/retry/read-back test passed.

#### Templates, AI Tools & Services Used
- **Frameworks & Libraries:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, Drizzle ORM, Zod, Lucide React, Jest, Playwright.
- **Services:** Neon Serverless PostgreSQL, Vercel, Resend.
- **Photography:** Creative Commons rooftop solar & property photographs from Wikimedia Commons (`CC BY 4.0` / `CC BY-SA 4.0`, attributed in `README.md` and site footer; no AI-generated images used).
- **AI Assistance:** An AI coding assistant was used for assessment review, implementation fixes, additional tests, and documentation. The final implementation was verified with automated tests and a deployed database-backed enquiry test. `<Confirm this accurately reflects your use and add any other tools you used.>`

#### One Improvement Prioritized Before Public Launch (and Why)
- **Move post-submission alerts into a durable transactional outbox/queue with CRM & WhatsApp Business webhook delivery, paired with verified local Goa case studies and exact GEDA/GED tariff slabs:**
  - *Why:* Currently, Resend notification runs inline after the Postgres commit, so transient email errors mark `notification_status = 'failed'` without automatic background retries. A durable outbox + instant WhatsApp/CRM routing prevents warm local leads from going cold, and replacing illustrative sizing estimates with verified Goa projects and official tariff tables builds stronger homeowner and hotelier trust at launch.

#### Unfinished / Pending Items
- **Before emailing the submission:** Enter your actual time spent, finalize the truthful personal-contribution and AI/tool disclosures above, and attach this proof with the repository link. Deployment and live enquiry verification are complete.
