# 07 — Backend System Design, Block Diagrams & Complete File Inventory

> **Focus:** Deep backend architecture, clear separation of concerns (Controller → Validation → Idempotency/Service → Repository → Persistence/Notification), concrete frontend/backend block diagrams, and the exact file inventory we will build and present.

---

## 1. End-to-End System Block Diagram (Frontend ↔ Backend ↔ Data)

```mermaid
flowchart LR
    subgraph Client["CLIENT LAYER (Mobile 390px & Desktop Browser)"]
        P1["/ (Homepage Router + Fit Finder)"]
        P2["/residential-solar-goa (Advisor + Checklist + Form)"]
        P3["/commercial-solar-goa (Load Explorer + FAQ + Form)"]
        UIState["Form Client State (Idempotency-Key UUIDv4 + Pre-filled Context)"]
    end

    subgraph NextServer["NEXT.JS APP ROUTER SERVER (Vercel Serverless / Node Runtime)"]
        SSR["SSR / Metadata Engine (Title, Meta, Canonical, JSON-LD, Sitemap)"]
        
        subgraph Backend["BACKEND LAYERS (/api/* & src/server/*)"]
            API_Enq["POST /api/enquiries (Route Controller)"]
            API_List["GET /api/enquiries (Token-Gated Verification API)"]
            API_Health["GET /api/health (Readiness Probe)"]
            
            Val["Validation & Normalization (Zod + Phone/Email Normalizer)"]
            Svc["Enquiry Service (Orchestration, Hash Fingerprinting, Idempotency State Machine)"]
            Repo["Enquiry Repository (Drizzle Parameterized SQL)"]
            Notify["Notification Adapter (Resend Email - Non-Blocking)"]
            Obs["Structured Logger & Error Mapper"]
        end
    end

    subgraph Storage["PERSISTENT STORAGE & EXTERNAL SERVICES"]
        PG[("Neon PostgreSQL (Pooled Runtime + Direct Migrations)")]
        Inbox["Private Test Inbox (Resend -> Verified Email)"]
    end

    P1 -->|Internal Link + Query/Anchor| P2
    P1 -->|Internal Link + Query/Anchor| P3
    P2 --> UIState
    P3 --> UIState
    UIState -->|"POST /api/enquiries + Idempotency-Key"| API_Enq
    API_Enq --> Val --> Svc --> Repo --> PG
    Svc -.->|"After DB Commit (Non-Blocking)"| Notify --> Inbox
    API_Enq --> Obs
    API_List --> Repo
    API_Health --> Repo
    SSR --> P1 & P2 & P3
```

---

## 2. Frontend Architecture Block Diagram

```mermaid
flowchart TD
    Layout["src/app/layout.tsx (Fonts, SiteHeader, SiteFooter, Base Metadata)"]
    
    subgraph Pages["3 SEO-Targeted App Router Pages"]
        Home["src/app/page.tsx (/)"]
        Res["src/app/residential-solar-goa/page.tsx"]
        Com["src/app/commercial-solar-goa/page.tsx"]
    end

    subgraph Interactive["Client Interactive Decision Components"]
        Finder["HomeStartingPointFinder.tsx (2-Tap Property + Pain Router)"]
        ResAdv["ResidentialAdvisor.tsx (Bill Slider + Outage + Roof -> kWp & Battery)"]
        FlowSVG["PowerFlowDiagram.tsx (Grid-Tied vs Hybrid Battery SVG)"]
        Checklist["VisitPrepChecklist.tsx (4-Item Site Survey Readiness)"]
        ComExp["CommercialExplorer.tsx (Hospitality/Commercial Load & DG Offset)"]
        Faq["FacilityFaqAccordion.tsx (Owner / Facility Manager Q&A)"]
    end

    subgraph FormFlow["Shared Mobile-First Conversion Engine"]
        Form["SiteVisitForm.tsx"]
        KeyMgr["Idempotency Key Manager (useRef UUIDv4, rotated only on new form reset)"]
        ClientVal["Shared Zod Pre-Check (src/lib/validation/enquiry.ts)"]
        Fetch["fetch('/api/enquiries', { headers: { 'Idempotency-Key': key } })"]
        ResultUI["Result States: 201 Success Ticket | 200 Replay | 422 Field Errors | 409/429/500 Retry"]
    end

    Layout --> Home & Res & Com
    Home --> Finder
    Res --> ResAdv & FlowSVG & Checklist & Form
    Com --> ComExp & Faq & Form
    ResAdv -->|"One-tap pre-fill estimatorContext"| Form
    ComExp -->|"One-tap pre-fill estimatorContext"| Form
    Form --> KeyMgr & ClientVal --> Fetch --> ResultUI
```

### Key Frontend Design Rules
1. **Server Components by Default (`page.tsx`):** Every page renders semantic HTML (`<h1>`, SEO copy, internal links, metadata) on the server so `curl` / search crawlers see full content immediately.
2. **Isolated Client Islands (`'use client'`):** Only interactive calculators, accordions, and `SiteVisitForm.tsx` ship client JS.
3. **One-Tap Advisor → Form Bridge:** The interactive advisor stores its current estimate (`suggestedKw`, `recommendedSystem`, `roofType`, `outageProfile`) and injects it into `SiteVisitForm` via React props/callback so the mobile user never types the same information twice.

---

## 3. Backend Architecture Block Diagram (Layered Modular Design)

```mermaid
flowchart TD
    Req["Incoming HTTP Request"] --> Route["1. Route Controller Layer: src/app/api/enquiries/route.ts"]
    
    subgraph Middleware["2. Guard & Input Layer"]
        Corr["Assign Correlation ID (crypto.randomUUID)"]
        Size["Body Parse & Payload Guard (400 on malformed JSON)"]
        Honey["Honeypot Check (silent 202 fake-ok if bot field filled)"]
        Header["Idempotency-Key UUIDv4 Header Check (400 if missing/invalid)"]
        Zod["Zod Schema + Normalization (src/lib/validation/enquiry.ts) -> 422 Field Errors"]
    end

    subgraph Service["3. Domain & Idempotency Service: src/server/services/enquiryService.ts"]
        Hash["Canonical JSON SHA-256 Request Fingerprint (src/lib/security/hash.ts)"]
        Rate["Postgres Velocity Guard: Recent count by ip_hash / contact_value -> 429"]
        Claim["Atomic Claim: INSERT ... ON CONFLICT (idempotency_key) DO NOTHING"]
        Branch{"Row Inserted?"}
        Inspect["SELECT existing row by idempotency_key"]
        HashCheck{"request_hash == incomingHash?"}
        StateCheck{"idempotency_status?"}
        Complete["UPDATE row: idempotency_status = 'completed'"]
    end

    subgraph Repo["4. Repository & Data Layer: src/server/repositories/enquiryRepo.ts"]
        DB[("Neon PostgreSQL (site_visit_enquiries)")]
    end

    subgraph SideEffect["5. Post-Commit Side-Effect: src/server/notifications/enquiryNotifier.ts"]
        Resend["Resend Email API (Private Test Inbox)"]
        UpdateNotif["UPDATE notification_status = 'sent' | 'failed' | 'skipped'"]
    end

    Route --> Corr --> Size --> Honey --> Header --> Zod --> Hash --> Rate --> Claim --> Branch
    Branch -->|"Yes (Fresh Request)"| Complete --> Resend --> UpdateNotif
    Branch -->|"No (Conflict)"| Inspect --> HashCheck
    HashCheck -->|"Mismatch"| Err422["Return 422 idempotency_key_reused"]
    HashCheck -->|"Match"| StateCheck
    StateCheck -->|"processing (< 5 min)"| Err409["Return 409 Conflict + Retry-After: 2"]
    StateCheck -->|"processing (>= 5 min stale crash)"| ClaimReclaim["Reclaim stale lock & complete"] --> Resend
    StateCheck -->|"completed"| Replay200["Return 200 OK (deduplicated: true, same referenceCode)"]
    Claim -.-> Repo
    Inspect -.-> Repo
    Complete -.-> Repo
    UpdateNotif -.-> Repo
    Repo <--> DB
```

---

## 4. Detailed Backend Contracts & Failure Matrix

### A. `POST /api/enquiries`
- **Headers:**
  - `Content-Type: application/json`
  - `Idempotency-Key: <uuid-v4>` (required)
- **Request JSON:**
```json
{
  "visitorName": "Rohan Naik",
  "contactType": "phone",
  "contactValue": "98230 12345",
  "propertyType": "residential_villa",
  "sourcePage": "residential",
  "estimatorContext": {
    "monthlyBillInr": 4500,
    "outageFrequency": "moderate",
    "roofType": "mangalore_tile",
    "suggestedSystem": "Hybrid (Solar + Battery)",
    "suggestedKwRange": "3-5 kWp"
  },
  "websiteHoneypot": ""
}
```

- **HTTP Response Matrix (Every Case Testable via Jest & Playwright):**

| Status | Condition | JSON Shape | Side Effects |
|---|---|---|---|
| **201 Created** | Valid new enquiry | `{ ok: true, deduplicated: false, referenceCode: "SC-2026-8F2A", propertyType, contactMasked, message }` | Row stored in Postgres (`completed`), email attempted |
| **200 OK** | Retry with same `Idempotency-Key` & identical payload | `{ ok: true, deduplicated: true, referenceCode: "SC-2026-8F2A", message }` | **Zero** duplicate DB rows, **zero** duplicate emails |
| **202 Accepted** | Honeypot field non-empty (bot trap) | `{ ok: true, referenceCode: "SC-0000-0000", message }` | Dropped silently (no DB write, no email) |
| **400 Bad Request** | Malformed JSON or missing/invalid `Idempotency-Key` UUID | `{ ok: false, errorCode: "INVALID_REQUEST", message }` | None |
| **409 Conflict** | Concurrent duplicate while first request still `processing` | `{ ok: false, errorCode: "REQUEST_IN_PROGRESS", message }` + `Retry-After: 2` | None |
| **422 Unprocessable** | Zod validation failure OR `Idempotency-Key` reused with different body | `{ ok: false, errorCode: "VALIDATION_ERROR" | "IDEMPOTENCY_MISMATCH", message, fieldErrors: { ... } }` | None |
| **429 Too Many Requests** | >5 enquiries in 10 min from same `ip_hash` or normalized `contact_value` | `{ ok: false, errorCode: "RATE_LIMITED", message }` + `Retry-After: 600` | None |
| **500 Internal Error** | Unexpected DB outage (masked from client) | `{ ok: false, errorCode: "INTERNAL_ERROR", correlationId, message }` | Structured server error log |

### B. `GET /api/health`
- Executes lightweight `SELECT 1` against Neon via `enquiryRepo.ping()`.
- Returns `200 { ok: true, db: "connected", timestamp }` or `503 { ok: false, db: "unreachable" }`.

### C. `GET /api/enquiries` *(Token-Protected Verification Endpoint for Proof & Testing)*
- Requires `Authorization: Bearer <ADMIN_VIEW_TOKEN>` header (returns `401` if missing/wrong, `404` if `ADMIN_VIEW_TOKEN` is unset).
- Returns latest 20 enquiries with masked contacts (`+91******2345`), `referenceCode`, `propertyType`, `sourcePage`, `notificationStatus`, `createdAt` — makes end-to-end verification and redacted proof screenshots super clean without exposing raw secrets.

---

## 5. Complete Repository File Inventory (Every File We Will Build & Present)

```text
suncoast-energy-goa/
├── doc/                                           # Architecture, audit, research & phase playbook
│   ├── 00-REQUIREMENTS-AUDIT.md
│   ├── 01-TECH-STACK-AND-TOOLS.md
│   ├── 02-UI-UX-AND-ANTI-AI-SLOP-DESIGN.md
│   ├── 03-SYSTEM-DESIGN-AND-ARCHITECTURE.md
│   ├── 04-SEO-AND-CONTENT-STRATEGY.md
│   ├── 05-FILE-STRUCTURE-AND-IMPLEMENTATION-PLAN.md
│   ├── 06-RESEARCH-FINDINGS-AND-CORRECTIONS.md
│   ├── 07-BACKEND-SYSTEM-DESIGN-AND-BLOCK-DIAGRAMS.md
│   ├── phases.md
│   └── proofs/                                    # Saved phase outputs & Playwright screenshots
│
├── public/
│   ├── images/                                    # Curated local property+solar images (WebP/JPG)
│   └── favicon.svg                                # Suncoast SVG emblem
│
├── src/
│   ├── app/
│   │   ├── layout.tsx                             # Root layout, fonts, SiteHeader, SiteFooter
│   │   ├── globals.css                            # Suncoast PDF tokens (#113849, #086957, #F29430/#EC522E)
│   │   ├── page.tsx                               # Page 1: Homepage (`/`)
│   │   ├── residential-solar-goa/page.tsx         # Page 2: Residential Solar (`/residential-solar-goa`)
│   │   ├── commercial-solar-goa/page.tsx          # Page 3: Commercial Solar (`/commercial-solar-goa`)
│   │   ├── sitemap.ts                             # Dynamic sitemap.xml
│   │   ├── robots.ts                              # Dynamic robots.txt
│   │   └── api/
│   │       ├── health/route.ts                    # GET /api/health
│   │       └── enquiries/route.ts                 # POST /api/enquiries & token-gated GET /api/enquiries
│   │
│   ├── server/                                    # Explicit server-only backend domain modules
│   │   ├── db/
│   │   │   ├── index.ts                           # Lazy Neon HTTP Drizzle instance (DATABASE_URL pooled)
│   │   │   ├── schema.ts                          # site_visit_enquiries table, constraints, 6 indexes
│   │   │   └── migrations/                        # Drizzle SQL migration files
│   │   ├── repositories/
│   │   │   └── enquiryRepo.ts                     # SQL operations: ping, countRecent, claimIdempotent, findByKey, markCompleted, updateNotification, listRecent
│   │   ├── services/
│   │   │   └── enquiryService.ts                  # Orchestration, hash check, idempotency state machine, rate check
│   │   └── notifications/
│   │       └── enquiryNotifier.ts                 # Resend private test inbox delivery + graceful fallback
│   │
│   ├── lib/                                       # Shared pure utilities (used by backend + frontend + tests)
│   │   ├── validation/
│   │   │   └── enquiry.ts                         # Zod schemas, Indian/E.164 phone normalizer, contact masker
│   │   ├── calculators/
│   │   │   └── solarSizing.ts                     # Deterministic illustrative Goa sizing & battery advisor logic
│   │   ├── security/
│   │   │   └── hash.ts                            # Canonical JSON SHA-256 request hash + salted IP SHA-256
│   │   ├── ids.ts                                 # UUIDv7 generator + SC-XXXX ticket code generator
│   │   └── logger.ts                              # Privacy-safe structured JSON logger
│   │
│   └── components/
│       ├── layout/
│       │   ├── SiteHeader.tsx
│       │   ├── SiteFooter.tsx
│       │   └── Breadcrumb.tsx
│       ├── interactive/
│       │   ├── HomeStartingPointFinder.tsx        # Homepage 2-tap property & goal router
│       │   ├── ResidentialAdvisor.tsx             # Bill + outage + roof -> Grid-Tied vs Hybrid
│       │   ├── PowerFlowDiagram.tsx               # Interactive SVG diagram (Grid-Tied vs Hybrid)
│       │   ├── VisitPrepChecklist.tsx             # 4-step site visit preparation checklist
│       │   ├── CommercialExplorer.tsx             # Chosen commercial vertical load/system explorer
│       │   └── FacilityFaqAccordion.tsx           # Owner & facility manager Q&A
│       └── forms/
│           └── SiteVisitForm.tsx                  # Mobile-first enquiry form + Idempotency-Key + inline errors
│
├── tests/
│   ├── jest/                                      # Jest unit & backend API integration tests
│   │   ├── validation.test.ts
│   │   ├── solarSizing.test.ts
│   │   ├── hashAndIds.test.ts
│   │   └── enquiryServiceAndRoute.test.ts
│   └── e2e/                                       # Playwright browser + mobile viewport + screenshot proof tests
│       ├── seo-and-navigation.spec.ts
│       ├── residential-flow.spec.ts
│       ├── commercial-flow.spec.ts
│       └── enquiry-submission.spec.ts
│
├── .env.example                                   # Variable names ONLY (no secret values)
├── drizzle.config.ts                              # Uses DIRECT_URL for schema migrations
├── jest.config.ts                                 # Jest TypeScript config (`next/jest` or `ts-jest`)
├── playwright.config.ts                           # Playwright Chromium + Mobile viewport (`390x844`) config
├── next.config.ts
├── package.json
└── README.md
```
