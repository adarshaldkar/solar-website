import { randomUUID, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { logEvent } from "@/lib/logger";
import { maskContact } from "@/lib/validation/enquiry";
import { isDatabaseConfigured } from "@/server/db";
import {
  drizzleEnquiryRepo,
  type EnquiryRepository,
} from "@/server/repositories/enquiryRepo";
import { processSiteVisitEnquiry } from "@/server/services/enquiryService";

function extractClientIp(request: NextRequest): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || null;
  }
  return request.headers.get("x-real-ip") || null;
}

function safeTokenMatch(expected: string, provided: string): boolean {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(provided, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function handlePostEnquiry(
  request: NextRequest,
  deps: { repo?: EnquiryRepository; dbConfigured?: boolean } = {}
) {
  const correlationId = randomUUID();
  const dbConfigured = deps.dbConfigured ?? isDatabaseConfigured();

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        errorCode: "MALFORMED_JSON",
        message: "Request body must be valid JSON.",
      },
      { status: 400 }
    );
  }

  if (!dbConfigured) {
    const idempotencyKeyHeader = request.headers.get("idempotency-key");
    const dryCheck = await processSiteVisitEnquiry(
      {
        rawBody,
        idempotencyKeyHeader,
        clientIp: null,
        userAgent: request.headers.get("user-agent"),
        correlationId,
      },
      {
        repo: {
          ping: async () => false,
          countRecentRequests: async () => 0,
          claimIdempotentEnquiry: async () => {
            throw new Error("DB_NOT_CONFIGURED");
          },
          findByIdempotencyKey: async () => null,
          reclaimStaleProcessing: async () => null,
          markCompleted: async () => null,
          updateNotificationStatus: async () => undefined,
          listRecent: async () => [],
        },
      }
    ).catch((err) => {
      if (err instanceof Error && err.message === "DB_NOT_CONFIGURED") {
        return null;
      }
      throw err;
    });

    if (dryCheck && dryCheck.status !== 500) {
      return NextResponse.json(dryCheck.body, {
        status: dryCheck.status,
        headers: dryCheck.headers,
      });
    }

    return NextResponse.json(
      {
        ok: false,
        errorCode: "DATABASE_UNCONFIGURED",
        correlationId,
        message:
          "Database connection is not configured yet. Please add DATABASE_URL to .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const result = await processSiteVisitEnquiry(
      {
        rawBody,
        idempotencyKeyHeader: request.headers.get("idempotency-key"),
        clientIp: extractClientIp(request),
        userAgent: request.headers.get("user-agent"),
        correlationId,
      },
      { repo: deps.repo ?? drizzleEnquiryRepo }
    );

    return NextResponse.json(result.body, {
      status: result.status,
      headers: result.headers,
    });
  } catch (err) {
    logEvent("error", "enquiry.unexpected_error", {
      correlationId,
      reason: err instanceof Error ? err.message : "unknown_error",
    });
    return NextResponse.json(
      {
        ok: false,
        errorCode: "INTERNAL_ERROR",
        correlationId,
        message:
          "We could not save your request right now. Please try again in a moment.",
      },
      { status: 500 }
    );
  }
}

export async function handleGetEnquiries(
  request: NextRequest,
  deps: { repo?: EnquiryRepository; dbConfigured?: boolean } = {}
) {
  const configuredToken = process.env.ADMIN_VIEW_TOKEN?.trim();
  if (!configuredToken) {
    return NextResponse.json(
      { ok: false, errorCode: "NOT_FOUND", message: "Endpoint disabled." },
      { status: 404 }
    );
  }

  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (!token || !safeTokenMatch(configuredToken, token)) {
    return NextResponse.json(
      { ok: false, errorCode: "UNAUTHORIZED", message: "Invalid token." },
      { status: 401 }
    );
  }

  const dbConfigured = deps.dbConfigured ?? isDatabaseConfigured();
  if (!dbConfigured) {
    return NextResponse.json(
      { ok: false, errorCode: "DATABASE_UNCONFIGURED" },
      { status: 503 }
    );
  }

  const repo = deps.repo ?? drizzleEnquiryRepo;
  const rows = await repo.listRecent(20);

  return NextResponse.json({
    ok: true,
    count: rows.length,
    enquiries: rows.map((r) => ({
      referenceCode: r.referenceCode,
      propertyType: r.propertyType,
      sourcePage: r.sourcePage,
      contactMasked: maskContact(
        r.contactType as "phone" | "email",
        r.contactValue
      ),
      status: r.status,
      notificationStatus: r.notificationStatus,
      estimatorContext: r.estimatorContext,
      createdAt: r.createdAt,
    })),
  });
}
