# 03 — System Design, Database Architecture & Production Reliability

> **Senior Engineering Lens:** Implement real, explainable production reliability in code (Stripe-grade idempotency with payload fingerprinting, pooled serverless Postgres, composite/partial indexing, server-side validation, rate limiting, graceful degradation) — while keeping the codebase crisp enough to trace in 30 seconds during the 10% walkthrough.

---

## 1. Serverless vs. Traditional Server Trade-off Analysis

| Dimension | Serverless (Next.js App Router on Vercel + Neon Postgres) — **RECOMMENDED** | Traditional Long-Lived Server (Express/Node on VPS) |
|---|---|---|
| **Traffic Profile** | Bursty local SEO/referral traffic; scale-to-zero when idle, instant scale on spikes. | Pays 24/7 for idle compute; requires manual Nginx/TLS/PM2 setup. |
| **Goa Latency & SEO** | Static/SSR pages served from Mumbai CDN edge (`bom1`, ~15–25ms RTT to Goa); dynamic API runs in `bom1` next to Neon `ap-south-1`. | Single server location without extra CDN layer. |
| **DB Connection Safety** | Uses Neon's `@neondatabase/serverless` **HTTP driver** (`drizzle-orm/neon-http`) pointed at the `-pooler` URL so concurrent lambdas never exhaust Postgres `max_connections`. | Persistent TCP `pg.Pool` works natively. |
| **Walkthrough Clarity (10%)** | Zero DevOps clutter; single repository trace from `SiteVisitForm.tsx` -> `POST /api/enquiries` -> `schema.ts` -> Postgres row. | Split repos or Docker/proxy configs distract from core code. |

---

## 2. End-to-End Request Lifecycle (Walkthrough Trace)

```text
[ Mobile / Desktop Visitor ]
   │
   ├─ GET /, /residential-solar-goa, /commercial-solar-goa
   │    └─> Vercel Edge CDN (SSR HTML + unique Title/Meta/H1 + Internal Links)
   │
   └─ POST /api/enquiries
        │  Headers: Content-Type: application/json, Idempotency-Key: <uuid-v4>
        │  Body: { visitorName, contactType, contactValue, propertyType,
        │          sourcePage, estimatorContext?, websiteHoneypot? }
        ▼
[ Next.js Route Handler: src/app/api/enquiries/route.ts ]
   ├── 1. Correlation ID (`crypto.randomUUID()`) + safe structured logger
   ├── 2. Honeypot Check: if `websiteHoneypot` is non-empty -> silent 202 fake-ok (drops bots cleanly)
   ├── 3. Idempotency-Key Header Check: require valid UUIDv4 header (400 if missing/malformed)
   ├── 4. Zod Validation & Normalization (`422` JSON with field-level errors if invalid)
   ├── 5. Canonical Request Hash: SHA-256 of sorted canonical JSON payload
   ├── 6. Postgres Rate-Limit Check: count recent rows matching `ip_hash` or `contact_value`
   │       in the last 10 minutes using indexed query -> `429 Too Many Requests` + `Retry-After`
   ├── 7. Atomic Idempotent Claim & Insert (PostgreSQL):
   │       a) Attempt `INSERT INTO site_visit_enquiries (..., idempotency_status = 'processing')
   │          ON CONFLICT (idempotency_key) DO NOTHING RETURNING *;`
   │       b) If 0 rows returned -> `SELECT` existing row by `idempotency_key`:
   │            - If `request_hash !== incomingHash` -> return **422** (`idempotency_key_reused`)
   │            - If `idempotency_status === 'processing'` and `updated_at > NOW() - 5m` -> return **409 Conflict** (`Retry-After: 2`)
   │            - If `idempotency_status === 'completed'` -> replay stored `reference_code` (**200 OK**, `deduplicated: true`)
   │       c) If fresh row (or stale >5m crash lock reclaimed) -> finalize row as `'completed'`
   ├── 8. Non-Blocking Notification Side-Effect:
   │       Send formatted enquiry email via Resend (`ENQUIRY_NOTIFY_EMAIL`)
   │       Update `notification_status` ('sent' | 'failed' | 'skipped')
   │       *Crucial:* Email outage NEVER loses the lead because Step 7 already persisted it!
   └── 9. Return **201 Created** (fresh) or **200 OK** (replayed)
           { ok: true, referenceCode: "SC-2026-4F9A", deduplicated: false, message: "..." }
```

---

## 3. Database Schema (PostgreSQL / Neon)

Designed cleanly in `src/db/schema.ts`:

```sql
CREATE TABLE site_visit_enquiries (
  -- Time-ordered UUIDv7 generated in application layer (B-tree insert locality + shard-ready)
  id                    UUID PRIMARY KEY,

  -- Human-friendly ticket reference returned to visitor ("SC-XXXX")
  reference_code        VARCHAR(16) NOT NULL UNIQUE,

  -- Stripe-inspired idempotency protection (single-table pragmatic design)
  idempotency_key       UUID NOT NULL UNIQUE,
  request_hash          VARCHAR(64) NOT NULL,
  idempotency_status    VARCHAR(16) NOT NULL DEFAULT 'processing'
                          CHECK (idempotency_status IN ('processing', 'completed')),

  -- Future horizontal partitioning / regional routing key ('GA' = Goa)
  region_code           VARCHAR(8) NOT NULL DEFAULT 'GA',

  -- Core required fields from assignment brief
  visitor_name          VARCHAR(120) NOT NULL,
  contact_type          VARCHAR(16) NOT NULL CHECK (contact_type IN ('phone', 'email')),
  contact_value         VARCHAR(255) NOT NULL, -- Normalized (+91XXXXXXXXXX or lowercase email)
  contact_raw           VARCHAR(255) NOT NULL, -- Original input for auditability
  property_type         VARCHAR(64) NOT NULL,

  -- Page attribution & interactive tool metadata
  source_page           VARCHAR(32) NOT NULL CHECK (source_page IN ('residential', 'commercial')),
  estimator_context     JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- CRM lifecycle & email observability
  status                VARCHAR(24) NOT NULL DEFAULT 'new'
                          CHECK (status IN ('new', 'contacted', 'scheduled', 'archived')),
  notification_status   VARCHAR(24) NOT NULL DEFAULT 'pending'
                          CHECK (notification_status IN ('pending', 'sent', 'failed', 'skipped')),

  -- Salted SHA-256 IP hash for privacy-safe rate limiting (never raw PII IP)
  ip_hash               VARCHAR(64),
  user_agent            VARCHAR(256),

  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

> **Note on Neon HTTP Driver and idempotency:** The unique idempotency-key index plus a single-statement `INSERT ... ON CONFLICT DO NOTHING` ensures only one request can claim a key. A concurrent duplicate that observes the first request still processing receives `409` and can retry; this is uniqueness protection, not a multi-statement transaction.

---

## 4. Purposeful Indexing Strategy

| Index | Columns / Predicate | Exact Query It Accelerates |
|---|---|---|
| `idx_enquiries_idempotency_key` *(UNIQUE)* | `(idempotency_key)` | Atomic duplicate detection on `ON CONFLICT` & retry lookup (`O(log N)`). |
| `idx_enquiries_reference_code` *(UNIQUE)* | `(reference_code)` | Instant ticket lookup by human code `SC-XXXX`. |
| `idx_enquiries_ops_queue` *(COMPOSITE)* | `(region_code, status, created_at DESC)` | Ops queue: *"Show all `new` Goa enquiries newest-first"* (equality columns before range/sort). |
| `idx_enquiries_rate_limit_ip` *(COMPOSITE)* | `(ip_hash, created_at DESC)` | Sliding-window rate limit check over last 10 minutes without table scan. |
| `idx_enquiries_contact_recent` *(COMPOSITE)* | `(contact_value, created_at DESC)` | Duplicate lead / spam velocity check per normalized phone or email. |
| `idx_enquiries_failed_notify` *(PARTIAL)* | `(created_at) WHERE notification_status = 'failed'` | Tiny index of failed emails only, enabling fast recovery sweeps without scanning healthy rows. |

---

## 5. Sharding, Partitioning & Scaling Strategy (Senior Judgment)

### What We Build Now (Day 1 — Zero Bloat)
- **UUIDv7 Primary Keys:** Time-ordered so inserts always hit the rightmost B-tree leaf pages (avoiding random UUIDv4 cache thrashing) while remaining globally unique across future shards.
- **`region_code` Column (`'GA'`):** Baked into the schema and primary ops index from Day 1.
- **Neon Pooled Connection + Edge Caching:** Stateless pages never touch Postgres; only `POST /api/enquiries` writes to DB via PgBouncer.

### What We Document for Day 2 (When Scale Demands It)
1. **Read Replicas:** Route analytics/reporting dashboards to a Neon read replica; isolate lead-capture writes on the primary.
2. **PostgreSQL Declarative Time Partitioning:** Partition by `RANGE (created_at)` quarterly so old closed leads archive cleanly without vacuum overhead.
3. **Regional Horizontal Sharding:** If Suncoast expands across coastal states (`GA`, `MH`, `KA`), shard by `region_code` (or Citus tenant/region distribution key) so regional sales teams query a single shard with zero scatter-gather.
4. **Transactional Outbox / Queue:** Move Resend + WhatsApp Business API + CRM sync into an async `outbox_events` worker/QStash queue with exponential backoff retries.

---

## 6. Validation, Security & Privacy Guarantees

- **Strict Server Validation (`src/lib/validation/enquiry.ts`):**
  - `visitorName`: `2–100` chars, trimmed, control chars stripped.
  - `contactType`: `'phone' | 'email'`.
  - `contactValue`:
    - Phone: strips spaces/dashes/leading `0`/`+91`, accepts valid 10-digit Indian mobile (`^[6-9]\d{9}$`) or international E.164 (`^\+[1-9]\d{7,14}$`), stores normalized E.164 (`+91...`) alongside `contact_raw`.
    - Email: strict email validation, max `254` chars, lowercased.
  - `propertyType`: strict allow-list enum matching the exact UI options.
  - `estimatorContext`: bounded JSON schema (rejects arbitrary oversized nested objects).
- **Zero SQL Injection / XSS:** Drizzle parameterized queries + React output escaping + plain-text email templates.
- **Privacy in Logs & Screenshots:** Server logs output only `{ correlationId, referenceCode, sourcePage, propertyType, maskedContact }` (e.g., `+91******4210`), never raw phone/email PII or secrets.
