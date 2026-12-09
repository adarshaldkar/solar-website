# Suncoast Energy — Goa Rooftop Solar Website

A full-stack, mobile-first 3-page rooftop solar website built for **Suncoast Energy Private Limited (Goa)** using **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Drizzle ORM**, **Neon Serverless PostgreSQL**, **Zod**, and **Resend**.

---

## 1. Routes & Purpose

| Route | Purpose | Primary SEO Phrase |
|---|---|---|
| `/` | Homepage introducing Suncoast Energy and routing Goa homeowners vs. hospitality owners via an interactive 2-tap starting-point finder | `rooftop solar company in goa` |
| `/residential-solar-goa` | Homeowner guide covering GED net metering, when LFP battery backup helps (interactive power-flow diagram + sizing advisor), site-visit prep checklist, and mobile booking form | `home rooftop solar with battery backup goa` |
| `/commercial-solar-goa` | Commercial hospitality guide tailored for Goa boutique hotels, resorts & guesthouses (load explorer, waterproofing/DG/monsoon Q&A, and booking form) | `solar installation for hotels and resorts in goa` |

### Technical & API Routes
- `POST /api/enquiries` — Validates site-visit enquiries on the server (`Zod`), enforces UUID `Idempotency-Key` deduplication with SHA-256 payload fingerprinting, persists to PostgreSQL, and attempts a best-effort Resend notification after persistence. Notification delivery is awaited, but a notification failure never rolls back the saved enquiry.
- `GET /api/enquiries` — Token-gated (`Authorization: Bearer <ADMIN_VIEW_TOKEN>`) verification endpoint returning masked recent enquiries (disabled with `404` when `ADMIN_VIEW_TOKEN` is unset).
- `GET /api/health` — Database readiness probe (`SELECT 1` via Neon HTTP driver).
- `/sitemap.xml` & `/robots.txt` — Generated dynamically by Next.js App Router.

---

## 2. Architecture & Submission Trace (Walkthrough Guide)

Every site-visit submission flows through five clean, decoupled layers:

1. **Client Form (`src/components/forms/SiteVisitForm.tsx`):**
   - Collects the 3 required fields (**Name**, **Phone/WhatsApp or Email**, **Property Type**) plus optional context carried from `ResidentialAdvisor` or `CommercialExplorer`.
   - Generates a client UUIDv4 `Idempotency-Key` held in `useRef` so retries or double-taps on flaky mobile networks never create duplicate rows.
2. **Route Controller (`src/app/api/enquiries/route.ts` → `src/server/http/enquiriesHandler.ts`):**
   - Assigns a `correlationId`, parses JSON (`400` on malformed JSON), and delegates to the domain service.
3. **Validation & Normalization (`src/lib/validation/enquiry.ts`):**
   - Validates fields with a shared Zod schema and normalizes Indian mobile numbers to `+91XXXXXXXXXX` (or international E.164) and emails to lowercase, returning `422` field-level errors on bad input.
4. **Idempotency & Rate Guard Service (`src/server/services/enquiryService.ts` + `src/server/repositories/enquiryRepo.ts`):**
   - Drops honeypot bot submissions silently (`202`).
   - Checks sliding-window request counts by salted IP hash / normalized contact (`429` if >= 5 requests in 10 min).
   - Computes canonical JSON SHA-256 `request_hash` (`src/lib/security/hash.ts`) and performs an atomic `INSERT ... ON CONFLICT (idempotency_key) DO NOTHING` into `site_visit_enquiries` (`src/server/db/schema.ts`).
   - Replays `200 OK` (`deduplicated: true`) on identical retries, rejects key reuse with altered payloads (`422`), and returns `409 Conflict` if an identical request is actively in flight.
5. **Best-Effort Notification (`src/server/notifications/enquiryNotifier.ts`):**
   - Awaits the Resend email attempt after the database commit and updates `notification_status` (`sent` | `failed` | `skipped`). Email failure does not roll back the saved enquiry; no background retry is currently configured.

---

## 3. Environment Variables (Names Only — Never Commit Secrets)

Copy `.env.example` to `.env.local` and configure:

| Variable Name | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | **Yes** | Neon **pooled** (`-pooler`) PostgreSQL URL used at runtime |
| `DIRECT_URL` | **Yes** | Neon **direct** non-pooler PostgreSQL URL used by `drizzle-kit` migrations |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical base URL for SEO metadata, `sitemap.xml`, and `robots.txt`; Vercel's production/deployment host is used as a fallback |
| `RATE_LIMIT_SALT` | **Required in production** | Random secret of at least 32 characters for SHA-256 IP hashing. Production health checks fail if it is missing or too short. |
| `RESEND_API_KEY` | Optional | Resend API key for private test inbox notifications |
| `ENQUIRY_NOTIFY_EMAIL` | Optional | Test destination email address you control |
| `ADMIN_VIEW_TOKEN` | Optional | Bearer token enabling `GET /api/enquiries` verification readouts |

---

## 4. Local Setup, Database Migration & Verification

```bash
# 1. Install dependencies
npm install

# 2. Configure .env.local (never commit .env.local)
cp .env.example .env.local

# 3. Apply the checked-in migrations to Neon PostgreSQL
npm run db:migrate

# 4. Run typecheck, lint, Jest tests, and Next.js production build
npm run typecheck
npm run lint
npm test
npm run build

# 5. Start local development server
npm run dev

# 6. Run Playwright E2E tests (Desktop 1280x800 + Mobile 390x844)
npm run test:e2e
```

The standard Playwright form tests stub successful API responses; they verify browser behavior, not database delivery. To verify a real test-database write, configure `DATABASE_URL`, `DIRECT_URL`, and `ADMIN_VIEW_TOKEN` in `.env.local`, apply the migrations, then run this opt-in test with dummy details:

```powershell
$env:RUN_LIVE_ENQUIRY_E2E = "1"
npm run test:e2e:live
Remove-Item Env:RUN_LIVE_ENQUIRY_E2E
```

The live test writes one dummy enquiry, retries it with the same idempotency key, and checks the masked admin endpoint to confirm exactly one matching row. Test rows are intentionally retained for verification; do not point this test at production customer data.

---

## 5. Deploying to Vercel

1. Push the repository to GitHub (confirm `.env.local` is gitignored).
2. Import the project in Vercel (or run `vercel --prod` after `vercel login`).
3. Add the environment variables listed in Section 3 under **Project Settings → Environment Variables**.
4. Confirm `GET https://<your-preview-url>/api/health` returns `200 { "ok": true, "db": "connected" }`. A missing or short production `RATE_LIMIT_SALT` causes a `503` readiness response.

---

## 6. Testing a Dummy Enquiry

1. Visit `/residential-solar-goa` or `/commercial-solar-goa` on a phone or desktop browser.
2. Adjust the interactive advisor/explorer and tap **Pre-fill** (optional).
3. Test invalid validation: enter `"A"` and `"123"` → verify inline `422` field errors appear without creating a record.
4. Enter dummy details (e.g., Name: `Rohan Naik (Test)`, Phone: `9823000001`, Property Type: `Independent Villa / Bungalow`) and tap **Request Free Goa Site Visit**.
5. Verify the `SC-YYYY-XXXX` confirmation card appears and check your Neon database (`site_visit_enquiries`) or private Resend test inbox.

---

## 7. Image Attributions & Disclaimers

- **Illustrative figures:** All kWp estimates, roof square-footage approximations, and Goa sample scenarios are explicitly labeled **Illustrative Estimate** and verified only via an on-site survey.
- **Reference photography (Wikimedia Commons):**
  - `public/images/residential-3kw.jpg` — *Rooftop Solar Panels 3KW* by Dr. Chinchu C. (`CC BY 4.0`)
  - `public/images/hero-solar-rooftop.jpg` — *Solar Panels on Rooftop* by Esthee2010 (`CC BY-SA 4.0`)
  - `public/images/residential-homes-india.jpg` — *Rooftop Solar panels on homes in Mehsana, Gujarat, India* by Nizil Shah (`CC BY-SA 4.0`)
