import { NextRequest } from "next/server";
import { handleHealthCheck } from "@/server/http/healthHandler";
import {
  handleGetEnquiries,
  handlePostEnquiry,
} from "@/server/http/enquiriesHandler";
import type { SiteVisitEnquiryRow } from "@/server/db/schema";
import type {
  ClaimEnquiryInput,
  EnquiryRepository,
} from "@/server/repositories/enquiryRepo";
import { processSiteVisitEnquiry } from "@/server/services/enquiryService";

function createInMemoryRepo(initialRows: SiteVisitEnquiryRow[] = []): {
  repo: EnquiryRepository;
  rows: SiteVisitEnquiryRow[];
} {
  const rows: SiteVisitEnquiryRow[] = [...initialRows];

  const repo: EnquiryRepository = {
    async ping() {
      return true;
    },
    async countRecentRequests({ ipHash, contactValue, since }) {
      return rows.filter(
        (r) =>
          r.createdAt >= since &&
          (r.contactValue === contactValue ||
            (ipHash !== null && r.ipHash === ipHash))
      ).length;
    },
    async claimIdempotentEnquiry(input: ClaimEnquiryInput) {
      if (rows.some((r) => r.idempotencyKey === input.idempotencyKey)) {
        return null;
      }
      const now = new Date();
      const row: SiteVisitEnquiryRow = {
        ...input,
        idempotencyStatus: "processing",
        status: "new",
        notificationStatus: "pending",
        createdAt: now,
        updatedAt: now,
      };
      rows.push(row);
      return row;
    },
    async findByIdempotencyKey(key) {
      return rows.find((r) => r.idempotencyKey === key) ?? null;
    },
    async reclaimStaleProcessing({ idempotencyKey, staleBefore }) {
      const target = rows.find(
        (r) =>
          r.idempotencyKey === idempotencyKey &&
          r.idempotencyStatus === "processing" &&
          r.updatedAt < staleBefore
      );
      if (!target) return null;
      target.updatedAt = new Date();
      return target;
    },
    async markCompleted(id) {
      const target = rows.find((r) => r.id === id);
      if (!target) return null;
      target.idempotencyStatus = "completed";
      target.updatedAt = new Date();
      return target;
    },
    async updateNotificationStatus(id, status) {
      const target = rows.find((r) => r.id === id);
      if (target) {
        target.notificationStatus = status;
        target.updatedAt = new Date();
      }
    },
    async listRecent(limit = 20) {
      return [...rows]
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, limit);
    },
  };

  return { repo, rows };
}

function setNodeEnv(value: string | undefined) {
  if (value === undefined) {
    Reflect.deleteProperty(process.env, "NODE_ENV");
  } else {
    Reflect.set(process.env, "NODE_ENV", value);
  }
}

const VALID_KEY = "550e8400-e29b-41d4-a716-446655440000";
const VALID_PAYLOAD = {
  visitorName: "Aarav Dessai",
  contactType: "phone",
  contactValue: "9823012345",
  propertyType: "commercial_resort_hotel",
  sourcePage: "commercial",
  estimatorContext: {
    propertyScale: "medium_20_45",
    suggestedKwRange: "20–45 kWp",
  },
};

describe("Backend Enquiry Service & API Route Integration", () => {
  it("creates enquiry (201), sends notification once, and replays idempotently (200) without duplicate row", async () => {
    const { repo, rows } = createInMemoryRepo();
    const notifier = jest.fn().mockResolvedValue("sent");

    const first = await processSiteVisitEnquiry(
      {
        rawBody: VALID_PAYLOAD,
        idempotencyKeyHeader: VALID_KEY,
        clientIp: "203.0.113.10",
        userAgent: "JestTest/1.0",
        correlationId: "corr-1",
      },
      { repo, notifier }
    );

    expect(first.status).toBe(201);
    expect(first.body.ok).toBe(true);
    if (first.status === 201) {
      expect(first.body.deduplicated).toBe(false);
      expect(first.body.referenceCode).toMatch(/^SC-\d{4}-[A-Z0-9]{4}$/);
      expect(first.body.contactMasked).toBe("+91******2345");
    }
    expect(rows).toHaveLength(1);
    expect(rows[0].notificationStatus).toBe("sent");
    expect(notifier).toHaveBeenCalledTimes(1);

    // Retry with identical Idempotency-Key & payload
    const replay = await processSiteVisitEnquiry(
      {
        rawBody: VALID_PAYLOAD,
        idempotencyKeyHeader: VALID_KEY,
        clientIp: "203.0.113.10",
        userAgent: "JestTest/1.0",
        correlationId: "corr-2",
      },
      { repo, notifier }
    );

    expect(replay.status).toBe(200);
    if (replay.status === 200) {
      expect(replay.body.deduplicated).toBe(true);
      if (first.status === 201) {
        expect(replay.body.referenceCode).toBe(first.body.referenceCode);
      }
    }
    expect(rows).toHaveLength(1);
    expect(notifier).toHaveBeenCalledTimes(1);
  });

  it("keeps persisted lead even when email notification fails", async () => {
    const { repo, rows } = createInMemoryRepo();
    const notifier = jest.fn().mockResolvedValue("failed");

    const res = await processSiteVisitEnquiry(
      {
        rawBody: VALID_PAYLOAD,
        idempotencyKeyHeader: VALID_KEY,
        clientIp: "203.0.113.11",
        userAgent: null,
        correlationId: "corr-3",
      },
      { repo, notifier }
    );

    expect(res.status).toBe(201);
    expect(rows).toHaveLength(1);
    expect(rows[0].notificationStatus).toBe("failed");
    expect(rows[0].idempotencyStatus).toBe("completed");
  });

  it.each([null, "", "not-a-uuid"])(
    "rejects an invalid idempotency key before touching the repository: %p",
    async (idempotencyKeyHeader) => {
      const { repo, rows } = createInMemoryRepo();
      const findByKey = jest.spyOn(repo, "findByIdempotencyKey");
      const notifier = jest.fn();

      const result = await processSiteVisitEnquiry(
        {
          rawBody: VALID_PAYLOAD,
          idempotencyKeyHeader,
          clientIp: "203.0.113.15",
          userAgent: null,
          correlationId: "corr-invalid-key",
        },
        { repo, notifier }
      );

      expect(result.status).toBe(400);
      expect(findByKey).not.toHaveBeenCalled();
      expect(rows).toHaveLength(0);
      expect(notifier).not.toHaveBeenCalled();
    }
  );

  it("rejects reused Idempotency-Key with different payload (422 IDEMPOTENCY_MISMATCH)", async () => {
    const { repo } = createInMemoryRepo();
    const notifier = jest.fn().mockResolvedValue("skipped");

    await processSiteVisitEnquiry(
      {
        rawBody: VALID_PAYLOAD,
        idempotencyKeyHeader: VALID_KEY,
        clientIp: "203.0.113.12",
        userAgent: null,
        correlationId: "corr-4",
      },
      { repo, notifier }
    );

    const mismatch = await processSiteVisitEnquiry(
      {
        rawBody: { ...VALID_PAYLOAD, visitorName: "Different Person" },
        idempotencyKeyHeader: VALID_KEY,
        clientIp: "203.0.113.12",
        userAgent: null,
        correlationId: "corr-5",
      },
      { repo, notifier }
    );

    expect(mismatch.status).toBe(422);
    if (!mismatch.body.ok) {
      expect(mismatch.body.errorCode).toBe("IDEMPOTENCY_MISMATCH");
    }
  });

  it("returns 409 Conflict when an identical request is currently processing (<5 min)", async () => {
    const { repo } = createInMemoryRepo();
    await repo.claimIdempotentEnquiry({
      id: "01900000-0000-7000-8000-000000000001",
      referenceCode: "SC-2026-ABCD",
      idempotencyKey: VALID_KEY,
      requestHash: (await import("@/lib/security/hash")).hashCanonicalPayload({
        visitorName: "Aarav Dessai",
        contactType: "phone",
        contactValue: "+919823012345",
        propertyType: "commercial_resort_hotel",
        sourcePage: "commercial",
        estimatorContext: VALID_PAYLOAD.estimatorContext,
      }),
      regionCode: "GA",
      visitorName: "Aarav Dessai",
      contactType: "phone",
      contactValue: "+919823012345",
      contactRaw: "9823012345",
      propertyType: "commercial_resort_hotel",
      sourcePage: "commercial",
      estimatorContext: VALID_PAYLOAD.estimatorContext,
      ipHash: null,
      userAgent: null,
    });

    const conflict = await processSiteVisitEnquiry(
      {
        rawBody: VALID_PAYLOAD,
        idempotencyKeyHeader: VALID_KEY,
        clientIp: "203.0.113.12",
        userAgent: null,
        correlationId: "corr-6",
      },
      { repo }
    );

    expect(conflict.status).toBe(409);
    expect(conflict.headers?.["Retry-After"]).toBe("2");
    if (!conflict.body.ok) {
      expect(conflict.body.errorCode).toBe("REQUEST_IN_PROGRESS");
    }
  });

  it("reclaims a stale processing request without inserting a duplicate row", async () => {
    const { repo, rows } = createInMemoryRepo();
    const notifier = jest.fn().mockResolvedValue("sent");

    const initial = await processSiteVisitEnquiry(
      {
        rawBody: VALID_PAYLOAD,
        idempotencyKeyHeader: VALID_KEY,
        clientIp: "203.0.113.16",
        userAgent: null,
        correlationId: "corr-stale-initial",
      },
      { repo, notifier }
    );
    expect(initial.status).toBe(201);
    expect(rows).toHaveLength(1);

    rows[0].idempotencyStatus = "processing";
    rows[0].updatedAt = new Date(Date.now() - 6 * 60 * 1000);

    const recovered = await processSiteVisitEnquiry(
      {
        rawBody: VALID_PAYLOAD,
        idempotencyKeyHeader: VALID_KEY,
        clientIp: "203.0.113.16",
        userAgent: null,
        correlationId: "corr-stale-retry",
      },
      { repo, notifier }
    );

    expect(recovered.status).toBe(201);
    if (recovered.status === 201) {
      expect(recovered.body.referenceCode).toBe(
        rows[0].referenceCode
      );
    }
    expect(rows).toHaveLength(1);
    expect(rows[0].idempotencyStatus).toBe("completed");
    expect(notifier).toHaveBeenCalledTimes(1);
  });

  it("enforces Postgres rate limiting (429) after 5 recent requests", async () => {
    const { repo } = createInMemoryRepo();
    const notifier = jest.fn().mockResolvedValue("skipped");

    for (let i = 1; i <= 5; i++) {
      const key = `550e8400-e29b-41d4-a716-44665544000${i}`;
      const res = await processSiteVisitEnquiry(
        {
          rawBody: VALID_PAYLOAD,
          idempotencyKeyHeader: key,
          clientIp: "203.0.113.99",
          userAgent: null,
          correlationId: `corr-rl-${i}`,
        },
        { repo, notifier }
      );
      expect(res.status).toBe(201);
    }

    const blocked = await processSiteVisitEnquiry(
      {
        rawBody: VALID_PAYLOAD,
        idempotencyKeyHeader: "550e8400-e29b-41d4-a716-446655440009",
        clientIp: "203.0.113.99",
        userAgent: null,
        correlationId: "corr-rl-6",
      },
      { repo, notifier }
    );

    expect(blocked.status).toBe(429);
    expect(blocked.headers?.["Retry-After"]).toBe("600");
    if (!blocked.body.ok) {
      expect(blocked.body.errorCode).toBe("RATE_LIMITED");
    }

    const retry = await processSiteVisitEnquiry(
      {
        rawBody: VALID_PAYLOAD,
        idempotencyKeyHeader: "550e8400-e29b-41d4-a716-446655440001",
        clientIp: "203.0.113.99",
        userAgent: null,
        correlationId: "corr-rl-retry",
      },
      { repo, notifier }
    );
    expect(retry.status).toBe(200);
  });

  it("rate limits the same normalized contact across different IP addresses", async () => {
    const { repo } = createInMemoryRepo();
    const notifier = jest.fn().mockResolvedValue("skipped");

    for (let i = 1; i <= 5; i++) {
      const result = await processSiteVisitEnquiry(
        {
          rawBody: VALID_PAYLOAD,
          idempotencyKeyHeader: `550e8400-e29b-41d4-a716-44665544001${i}`,
          clientIp: `203.0.113.${100 + i}`,
          userAgent: null,
          correlationId: `corr-contact-rl-${i}`,
        },
        { repo, notifier }
      );
      expect(result.status).toBe(201);
    }

    const blocked = await processSiteVisitEnquiry(
      {
        rawBody: VALID_PAYLOAD,
        idempotencyKeyHeader: "550e8400-e29b-41d4-a716-446655440019",
        clientIp: "203.0.113.200",
        userAgent: null,
        correlationId: "corr-contact-rl-blocked",
      },
      { repo, notifier }
    );

    expect(blocked.status).toBe(429);
  });

  it("drops honeypot bot submissions cleanly (202) with zero DB writes", async () => {
    const { repo, rows } = createInMemoryRepo();
    const notifier = jest.fn();

    const res = await processSiteVisitEnquiry(
      {
        rawBody: { ...VALID_PAYLOAD, websiteHoneypot: "http://spam.example" },
        idempotencyKeyHeader: VALID_KEY,
        clientIp: "203.0.113.50",
        userAgent: null,
        correlationId: "corr-bot",
      },
      { repo, notifier }
    );

    expect(res.status).toBe(202);
    expect(rows).toHaveLength(0);
    expect(notifier).not.toHaveBeenCalled();
  });

  it("handles POST /api/enquiries validation errors (400/422) and token-gated GET", async () => {
    const { repo } = createInMemoryRepo();

    // Malformed JSON -> 400
    const badJsonReq = new NextRequest("http://localhost:3000/api/enquiries", {
      method: "POST",
      body: "{bad",
      headers: { "content-type": "application/json" },
    });
    const badJsonRes = await handlePostEnquiry(badJsonReq, {
      repo,
      dbConfigured: true,
    });
    expect(badJsonRes.status).toBe(400);

    // Non-object JSON array -> 422
    const arrayJsonReq = new NextRequest("http://localhost:3000/api/enquiries", {
      method: "POST",
      body: JSON.stringify([]),
      headers: {
        "content-type": "application/json",
        "idempotency-key": VALID_KEY,
      },
    });
    const arrayJsonRes = await handlePostEnquiry(arrayJsonReq, {
      repo,
      dbConfigured: true,
    });
    expect(arrayJsonRes.status).toBe(422);

    // Invalid payload -> 422 with fieldErrors
    const badPayloadReq = new NextRequest("http://localhost:3000/api/enquiries", {
      method: "POST",
      body: JSON.stringify({
        visitorName: "",
        contactType: "phone",
        contactValue: "123",
        propertyType: "residential_villa",
        sourcePage: "residential",
      }),
      headers: {
        "content-type": "application/json",
        "idempotency-key": VALID_KEY,
      },
    });
    const badPayloadRes = await handlePostEnquiry(badPayloadReq, {
      repo,
      dbConfigured: true,
    });
    expect(badPayloadRes.status).toBe(422);
    const badBody = await badPayloadRes.json();
    expect(badBody.fieldErrors.visitorName).toBeDefined();
    expect(badBody.fieldErrors.contactValue).toBeDefined();

    // Valid route POST -> 201
    const goodReq = new NextRequest("http://localhost:3000/api/enquiries", {
      method: "POST",
      body: JSON.stringify(VALID_PAYLOAD),
      headers: {
        "content-type": "application/json",
        "idempotency-key": VALID_KEY,
      },
    });
    const goodRes = await handlePostEnquiry(goodReq, {
      repo,
      dbConfigured: true,
    });
    expect(goodRes.status).toBe(201);

    // Token-gated GET /api/enquiries
    const originalAdminToken = process.env.ADMIN_VIEW_TOKEN;
    process.env.ADMIN_VIEW_TOKEN = "test-secret-token";
    try {
      const unauthGet = await handleGetEnquiries(
        new NextRequest("http://localhost:3000/api/enquiries"),
        { repo, dbConfigured: true }
      );
      expect(unauthGet.status).toBe(401);

      const authGet = await handleGetEnquiries(
        new NextRequest("http://localhost:3000/api/enquiries", {
          headers: { authorization: "Bearer test-secret-token" },
        }),
        { repo, dbConfigured: true }
      );
      expect(authGet.status).toBe(200);
      const listBody = await authGet.json();
      expect(listBody.count).toBe(1);
      expect(listBody.enquiries[0].contactMasked).toBe("+91******2345");
      expect(listBody.enquiries[0]).not.toHaveProperty("contactValue");
      expect(listBody.enquiries[0]).not.toHaveProperty("visitorName");
    } finally {
      if (originalAdminToken === undefined) {
        delete process.env.ADMIN_VIEW_TOKEN;
      } else {
        process.env.ADMIN_VIEW_TOKEN = originalAdminToken;
      }
    }
  });

  it("returns a clear database-unconfigured response for valid input without hashing an IP", async () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalSalt = process.env.RATE_LIMIT_SALT;
    setNodeEnv("production");
    delete process.env.RATE_LIMIT_SALT;

    try {
      const request = new NextRequest("http://localhost:3000/api/enquiries", {
        method: "POST",
        body: JSON.stringify(VALID_PAYLOAD),
        headers: {
          "content-type": "application/json",
          "idempotency-key": VALID_KEY,
          "x-forwarded-for": "203.0.113.1",
        },
      });
      const response = await handlePostEnquiry(request, {
        dbConfigured: false,
      });

      expect(response.status).toBe(503);
      expect(await response.json()).toMatchObject({
        ok: false,
        errorCode: "DATABASE_UNCONFIGURED",
      });
    } finally {
      setNodeEnv(originalNodeEnv);
      if (originalSalt === undefined) delete process.env.RATE_LIMIT_SALT;
      else process.env.RATE_LIMIT_SALT = originalSalt;
    }
  });

  it("disables the enquiry listing endpoint when no admin token is configured", async () => {
    const originalAdminToken = process.env.ADMIN_VIEW_TOKEN;
    delete process.env.ADMIN_VIEW_TOKEN;
    try {
      const response = await handleGetEnquiries(
        new NextRequest("http://localhost:3000/api/enquiries"),
        { dbConfigured: true }
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toMatchObject({
        ok: false,
        errorCode: "NOT_FOUND",
      });
    } finally {
      if (originalAdminToken !== undefined) {
        process.env.ADMIN_VIEW_TOKEN = originalAdminToken;
      }
    }
  });

  it("handles GET /api/health connected and unconfigured states", async () => {
    const { repo } = createInMemoryRepo();

    const unconfigured = await handleHealthCheck(repo, false);
    expect(unconfigured.status).toBe(503);
    expect((await unconfigured.json()).db).toBe("not_configured");

    const connected = await handleHealthCheck(repo, true);
    expect(connected.status).toBe(200);
    expect((await connected.json()).db).toBe("connected");
  });

  it("reports production as unready when its rate-limit salt is missing", async () => {
    const { repo } = createInMemoryRepo();
    const originalNodeEnv = process.env.NODE_ENV;
    const originalSalt = process.env.RATE_LIMIT_SALT;
    setNodeEnv("production");
    delete process.env.RATE_LIMIT_SALT;

    try {
      const response = await handleHealthCheck(repo, true);
      expect(response.status).toBe(503);
      expect(await response.json()).toMatchObject({
        ok: false,
        db: "connected",
        configuration: "incomplete",
      });
    } finally {
      setNodeEnv(originalNodeEnv);
      if (originalSalt === undefined) delete process.env.RATE_LIMIT_SALT;
      else process.env.RATE_LIMIT_SALT = originalSalt;
    }
  });
});
