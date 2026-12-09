import { generateReferenceCode, generateUuidV7, isValidUuid } from "@/lib/ids";
import { logEvent } from "@/lib/logger";
import { hashCanonicalPayload, hashIpAddress } from "@/lib/security/hash";
import {
  maskContact,
  parseAndNormalizeEnquiry,
  type PropertyType,
} from "@/lib/validation/enquiry";
import { sendEnquiryNotification } from "@/server/notifications/enquiryNotifier";
import {
  drizzleEnquiryRepo,
  type EnquiryRepository,
} from "@/server/repositories/enquiryRepo";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const STALE_PROCESSING_MS = 5 * 60 * 1000;

export type EnquiryServiceResult =
  | {
      status: 201 | 200;
      headers?: Record<string, string>;
      body: {
        ok: true;
        deduplicated: boolean;
        referenceCode: string;
        propertyType: PropertyType;
        contactMasked: string;
        message: string;
      };
    }
  | {
      status: 202;
      headers?: Record<string, string>;
      body: {
        ok: true;
        referenceCode: string;
        message: string;
      };
    }
  | {
      status: 400 | 409 | 422 | 429 | 500 | 503;
      headers?: Record<string, string>;
      body: {
        ok: false;
        errorCode: string;
        message: string;
        fieldErrors?: Record<string, string>;
        correlationId?: string;
      };
    };

export interface ProcessEnquiryDeps {
  repo?: EnquiryRepository;
  notifier?: typeof sendEnquiryNotification;
  now?: () => Date;
}

export async function processSiteVisitEnquiry(
  params: {
    rawBody: unknown;
    idempotencyKeyHeader: string | null;
    clientIp: string | null;
    userAgent: string | null;
    correlationId: string;
  },
  deps: ProcessEnquiryDeps = {}
): Promise<EnquiryServiceResult> {
  const repo = deps.repo ?? drizzleEnquiryRepo;
  const notifier = deps.notifier ?? sendEnquiryNotification;
  const now = deps.now ? deps.now() : new Date();

  const idempotencyKey = params.idempotencyKeyHeader?.trim() ?? "";
  if (!idempotencyKey || !isValidUuid(idempotencyKey)) {
    return {
      status: 400,
      body: {
        ok: false,
        errorCode: "INVALID_IDEMPOTENCY_KEY",
        message: "Missing or invalid Idempotency-Key UUID header.",
      },
    };
  }

  const parsed = parseAndNormalizeEnquiry(params.rawBody);
  if (!parsed.ok) {
    return {
      status: 422,
      body: {
        ok: false,
        errorCode: "VALIDATION_ERROR",
        message: "Please check the highlighted fields and try again.",
        fieldErrors: parsed.fieldErrors,
      },
    };
  }

  const enquiry = parsed.data;

  // Honeypot trap: bots fill hidden fields; return silent 202 without touching DB or email
  if (enquiry.websiteHoneypot.trim().length > 0) {
    logEvent("info", "enquiry.honeypot_dropped", {
      correlationId: params.correlationId,
    });
    return {
      status: 202,
      body: {
        ok: true,
        referenceCode: "SC-0000-0000",
        message: "Thank you. Your site-visit request has been received.",
      },
    };
  }

  // Canonical hash excludes transient fields so retries match deterministically
  const requestHash = hashCanonicalPayload({
    visitorName: enquiry.visitorName,
    contactType: enquiry.contactType,
    contactValue: enquiry.contactValue,
    propertyType: enquiry.propertyType,
    sourcePage: enquiry.sourcePage,
    estimatorContext: enquiry.estimatorContext,
  });

  const ipHash = hashIpAddress(params.clientIp);

  // Check if this Idempotency-Key was already seen BEFORE checking rate limits,
  // so legitimate retries on flaky mobile networks never hit a rate-limit error.
  const existingBeforeClaim = await repo.findByIdempotencyKey(idempotencyKey);
  if (existingBeforeClaim) {
    if (existingBeforeClaim.requestHash !== requestHash) {
      return {
        status: 422,
        body: {
          ok: false,
          errorCode: "IDEMPOTENCY_MISMATCH",
          message:
            "This submission token was already used with different details. Please refresh and submit again.",
        },
      };
    }

    if (existingBeforeClaim.idempotencyStatus === "completed") {
      return {
        status: 200,
        body: {
          ok: true,
          deduplicated: true,
          referenceCode: existingBeforeClaim.referenceCode,
          propertyType: existingBeforeClaim.propertyType as PropertyType,
          contactMasked: maskContact(
            existingBeforeClaim.contactType as "phone" | "email",
            existingBeforeClaim.contactValue
          ),
          message: `Your site-visit request (${existingBeforeClaim.referenceCode}) is already confirmed.`,
        },
      };
    }

    const staleBefore = new Date(now.getTime() - STALE_PROCESSING_MS);
    if (existingBeforeClaim.updatedAt >= staleBefore) {
      return {
        status: 409,
        headers: { "Retry-After": "2" },
        body: {
          ok: false,
          errorCode: "REQUEST_IN_PROGRESS",
          message:
            "Your previous request is still being processed. Please wait a moment.",
        },
      };
    }

    // Reclaim stale lock left behind by a crashed worker
    const reclaimed = await repo.reclaimStaleProcessing({
      idempotencyKey,
      staleBefore,
    });
    if (!reclaimed) {
      return {
        status: 409,
        headers: { "Retry-After": "2" },
        body: {
          ok: false,
          errorCode: "REQUEST_IN_PROGRESS",
          message:
            "Your request is currently being finalized. Please retry in a moment.",
        },
      };
    }

    const completed = await repo.markCompleted(reclaimed.id);
    const finalRow = completed ?? reclaimed;
    return {
      status: 201,
      body: {
        ok: true,
        deduplicated: false,
        referenceCode: finalRow.referenceCode,
        propertyType: finalRow.propertyType as PropertyType,
        contactMasked: maskContact(enquiry.contactType, enquiry.contactValue),
        message: `Site-visit request ${finalRow.referenceCode} confirmed. Suncoast Goa will reach out shortly.`,
      },
    };
  }

  // Sliding-window Postgres rate check for genuinely new submissions
  const recentWindowStart = new Date(now.getTime() - RATE_LIMIT_WINDOW_MS);
  const recentCount = await repo.countRecentRequests({
    ipHash,
    contactValue: enquiry.contactValue,
    since: recentWindowStart,
  });

  if (recentCount >= RATE_LIMIT_MAX_REQUESTS) {
    logEvent("warn", "enquiry.rate_limited", {
      correlationId: params.correlationId,
      sourcePage: enquiry.sourcePage,
    });
    return {
      status: 429,
      headers: { "Retry-After": "600" },
      body: {
        ok: false,
        errorCode: "RATE_LIMITED",
        message:
          "Too many requests in a short window. Please wait a few minutes before submitting again.",
      },
    };
  }

  // Atomic idempotent claim
  const id = generateUuidV7(now.getTime());
  const referenceCode = generateReferenceCode(now.getUTCFullYear());

  const claimed = await repo.claimIdempotentEnquiry({
    id,
    referenceCode,
    idempotencyKey,
    requestHash,
    regionCode: "GA",
    visitorName: enquiry.visitorName,
    contactType: enquiry.contactType,
    contactValue: enquiry.contactValue,
    contactRaw: enquiry.contactRaw,
    propertyType: enquiry.propertyType,
    sourcePage: enquiry.sourcePage,
    estimatorContext: enquiry.estimatorContext,
    ipHash,
    userAgent: params.userAgent ? params.userAgent.slice(0, 256) : null,
  });

  // Race fallback if another concurrent request claimed the key between find & insert
  if (!claimed) {
    const raced = await repo.findByIdempotencyKey(idempotencyKey);
    if (raced && raced.requestHash !== requestHash) {
      return {
        status: 422,
        body: {
          ok: false,
          errorCode: "IDEMPOTENCY_MISMATCH",
          message:
            "This submission token was already used with different details.",
        },
      };
    }
    if (raced && raced.idempotencyStatus === "completed") {
      return {
        status: 200,
        body: {
          ok: true,
          deduplicated: true,
          referenceCode: raced.referenceCode,
          propertyType: raced.propertyType as PropertyType,
          contactMasked: maskContact(
            raced.contactType as "phone" | "email",
            raced.contactValue
          ),
          message: `Your site-visit request (${raced.referenceCode}) is already confirmed.`,
        },
      };
    }

    return {
      status: 409,
      headers: { "Retry-After": "2" },
      body: {
        ok: false,
        errorCode: "REQUEST_IN_PROGRESS",
        message:
          "Your submission is currently being processed. Please wait a moment.",
      },
    };
  }

  await repo.markCompleted(claimed.id);

  const summaryParts = [
    enquiry.estimatorContext.suggestedSystem,
    enquiry.estimatorContext.suggestedKwRange,
    enquiry.estimatorContext.roofType,
  ].filter(Boolean);

  // Best-effort notification after persistence; email failure never rolls back the lead.
  const notificationStatus = await notifier({
    referenceCode: claimed.referenceCode,
    visitorName: enquiry.visitorName,
    contactType: enquiry.contactType,
    contactValue: enquiry.contactValue,
    propertyType: enquiry.propertyType,
    sourcePage: enquiry.sourcePage,
    estimatorSummary:
      summaryParts.length > 0 ? summaryParts.join(" · ") : undefined,
  });

  await repo.updateNotificationStatus(claimed.id, notificationStatus);

  const contactMasked = maskContact(enquiry.contactType, enquiry.contactValue);

  logEvent("info", "enquiry.created", {
    correlationId: params.correlationId,
    referenceCode: claimed.referenceCode,
    sourcePage: enquiry.sourcePage,
    propertyType: enquiry.propertyType,
    contactMasked,
    notificationStatus,
  });

  return {
    status: 201,
    body: {
      ok: true,
      deduplicated: false,
      referenceCode: claimed.referenceCode,
      propertyType: enquiry.propertyType,
      contactMasked,
      message: `Site-visit request ${claimed.referenceCode} confirmed. Our Goa engineering team will reach out via ${enquiry.contactType === "phone" ? "phone/WhatsApp" : "email"}.`,
    },
  };
}
