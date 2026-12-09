import { NextResponse } from "next/server";
import { isRateLimitSaltValid } from "@/lib/security/hash";
import { isDatabaseConfigured } from "@/server/db";
import { drizzleEnquiryRepo } from "@/server/repositories/enquiryRepo";

export async function handleHealthCheck(
  repo = drizzleEnquiryRepo,
  dbConfigured = isDatabaseConfigured()
) {
  const timestamp = new Date().toISOString();

  if (!dbConfigured) {
    return NextResponse.json(
      {
        ok: false,
        db: "not_configured",
        message: "DATABASE_URL is not configured yet.",
        timestamp,
      },
      { status: 503 }
    );
  }

  try {
    await repo.ping();
    if (!isRateLimitSaltValid()) {
      return NextResponse.json(
        {
          ok: false,
          db: "connected",
          configuration: "incomplete",
          message:
            "RATE_LIMIT_SALT must contain at least 32 characters in production.",
          timestamp,
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        db: "connected",
        timestamp,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        db: "unreachable",
        timestamp,
      },
      { status: 503 }
    );
  }
}
