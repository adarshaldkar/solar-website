# 01 — Tech Stack, Architecture Choices & Third-Party Tools

> **Guiding Principle:** Maximize reliability, mobile UX, SEO fidelity, and live-walkthrough clarity within the **4–6 hour** target — using stateless serverless primitives, a single PostgreSQL source of truth, and zero unnecessary external queues/caches.

---

## 1. Recommended Core Stack

| Layer | Choice | Why This Wins for Suncoast | Alternative Considered (Why Not) |
|---|---|---|---|
| **Full-Stack Framework** | **Next.js (App Router) + TypeScript** | Server-rendered HTML out of the box (critical for 20% On-Page SEO), built-in Route Handlers (`POST /api/enquiries`) for full-stack validation/persistence (30%), clean descriptive file routes, zero CORS overhead. | *Vite + Express:* Requires two deployments, manual SSR meta handling for SEO, CORS config. *Astro:* Great for static sites, slightly clunkier for shared stateful React interactive advisors + forms. |
| **Styling & UI** | **Tailwind CSS v4 + Suncoast Design Tokens** | Zero runtime CSS overhead, fast mobile-first layout, bespoke visual identity matching Suncoast's PDF brand palette without looking like default shadcn/MUI templates. | *MUI / Chakra / Default template:* Often triggers an instant "generic AI template" impression. |
| **Icons & Diagrams** | **Lucide React** + **Custom Inline SVGs** | Inline SVG system diagrams (Grid-Tied vs. Hybrid Battery flow, Roof Mounting comparison) give genuine technical clarity in ~2KB with zero broken external assets. | Heavy charting libraries (Recharts/Chart.js) add bundle weight on mobile 4G where custom SVG bars/flows are sharper and faster. |
| **Schema & Validation** | **Zod** (shared across client & server) | Single source of truth for validation rules; returns structured `422` field-level errors from the server and renders them cleanly inline on mobile. | Hand-rolled `if/else` drifts between client and server. |
| **Database** | **Neon Serverless PostgreSQL** + **Drizzle ORM** (`@neondatabase/serverless` HTTP driver) | Real relational persistence, atomic `ON CONFLICT` idempotency, real composite & partial indexes, pooled HTTP driver avoids connection exhaustion on serverless Lambdas, SQL clarity during the 10% walkthrough. | *Formspree / Google Sheets:* Allowed by brief, but offers weak backend depth for explaining indexing, idempotency, and server validation. *Redis/Upstash:* Unnecessary extra service—Postgres handles our sliding-window rate check cleanly. |
| **Email / Test Inbox** | **Resend** (best-effort secondary channel after DB commit) | Attempts delivery to a private test inbox after persistence. Delivery is awaited by the request; an email failure does not roll back the saved lead. | Email-only without DB loses leads if SMTP/API blips. |
| **Hosting & Deployment** | **Vercel** (Mumbai `bom1` function region) | Instant HTTPS preview URLs, edge CDN close to Goa visitors, seamless Next.js + Neon integration. | *Render/Railway free tier:* Cold-start sleep delays hurt UX. *VPS:* Unnecessary ops overhead for a 4–6h build. |
| **Testing & QA** | **Jest** (unit & in-memory API route integration tests) + **Playwright** (desktop & mobile `390x844` browser flows) + opt-in live-database Playwright verification | Standard browser tests verify UI/API-response handling; only the opt-in live test verifies database persistence and idempotent retry. | Manual-only testing misses edge cases during live reviewer testing. |

---

## 2. Database Connection Architecture (Neon + Vercel Best Practice)

Neon provides **two distinct connection strings**, and mixing them up causes real production bugs in serverless Next.js:

1. **`DATABASE_URL` (Pooled `-pooler` hostname — PgBouncer Transaction Mode):**
   - Used by the Next.js runtime (`drizzle-orm/neon-http` with `@neondatabase/serverless`).
   - Sends stateless queries over HTTP, preventing TCP connection exhaustion under concurrent serverless invocations.
   - Instantiate lazily inside a getter (`getDb()`) so `next build` never fails if env vars aren't injected during static build analysis.
2. **`DIRECT_URL` (Direct non-pooler hostname):**
   - Used **only** by `drizzle-kit` migrations/push (`drizzle.config.ts`).
   - Transaction-mode PgBouncer breaks prepared statements / transactional DDL during migrations.

---

## 3. Third-Party Services & Asset Strategy

### Infrastructure (100% Free Tiers)
1. **Vercel** — Hosting & serverless functions (`bom1` Mumbai region).
2. **Neon** — Serverless PostgreSQL (`ap-south-1` Mumbai if available on account, with database branching for preview vs. prod).
3. **Resend** *(optional secondary alert)* — Sends test inbox email via `onboarding@resend.dev` to your verified test Gmail (no custom domain needed for testing!).
4. **GitHub** — Repository with reviewer access + clean commit history.

### Visual & Imagery Strategy (Assignment Requirement: *"relevant images of solar systems and the properties they serve"*)
- Every image MUST show **both the solar system AND the property it serves** (e.g., residential home roof with solar panels, commercial resort/building rooftop array) — never abstract glowing globes.
- Use curated, properly licensed high-res photography (Unsplash/Pexels with source links logged in `README.md` / handover note) served locally from `/public/images/` via `next/image` (WebP/AVIF, explicit dimensions, zero layout shift), paired with custom architectural SVG diagrams.

---

## 4. Environment Variables Inventory (Names Only — Zero Secrets in Repo)

| Variable Name | Required? | Purpose |
|---|---|---|
| `DATABASE_URL` | **Yes** | Neon **pooled** (`-pooler`) PostgreSQL URL for runtime queries |
| `DIRECT_URL` | **Yes** | Neon **direct** PostgreSQL URL for Drizzle schema migrations |
| `NEXT_PUBLIC_SITE_URL` | **Yes** | Canonical base URL for SEO metadata, OpenGraph, and `sitemap.xml` |
| `RATE_LIMIT_SALT` | **Required in production** | Secret salt of at least 32 characters for hashing visitor IPs (`SHA-256`) before storing abuse/rate-limit metadata |
| `RESEND_API_KEY` | Optional | Enables best-effort email delivery to private test inbox; the request awaits the attempt |
| `ENQUIRY_NOTIFY_EMAIL` | Optional | Destination test email address you control |
| `ADMIN_VIEW_TOKEN` | Optional | Bearer token protecting a private `GET /api/enquiries` verification endpoint for debugging/screenshots |

> **Security Rule:** `.env.local` is gitignored. `.env.example` contains **only** variable names and dummy placeholder syntax — never real credentials or customer PII.
