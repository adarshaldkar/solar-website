import { expect, test } from "@playwright/test";

test("Phase 1-2 live HTTP API verification", async ({ request }) => {
  // 1. Health probe
  const healthRes = await request.get("/api/health");
  const healthJson = await healthRes.json();
  expect([200, 503]).toContain(healthRes.status());
  expect(healthJson).toHaveProperty("timestamp");

  if (healthJson.db === "not_configured") {
    const unavailableRes = await request.post("/api/enquiries", {
      headers: {
        "Idempotency-Key": "550e8400-e29b-41d4-a716-446655440002",
      },
      data: {
        visitorName: "Dummy Availability Check",
        contactType: "phone",
        contactValue: "9823012345",
        propertyType: "residential_villa",
        sourcePage: "residential",
      },
    });
    expect(unavailableRes.status()).toBe(503);
    expect(await unavailableRes.json()).toMatchObject({
      ok: false,
      errorCode: "DATABASE_UNCONFIGURED",
    });
  }

  // 2. Missing Idempotency-Key -> 400
  const missingKeyRes = await request.post("/api/enquiries", {
    data: {
      visitorName: "Test Visitor",
      contactType: "phone",
      contactValue: "9823012345",
      propertyType: "residential_villa",
      sourcePage: "residential",
    },
  });
  expect(missingKeyRes.status()).toBe(400);
  const missingKeyJson = await missingKeyRes.json();
  expect(missingKeyJson.errorCode).toBe("INVALID_IDEMPOTENCY_KEY");

  // 3. Invalid inputs -> 422 with fieldErrors
  const invalidRes = await request.post("/api/enquiries", {
    headers: {
      "Idempotency-Key": "550e8400-e29b-41d4-a716-446655440000",
    },
    data: {
      visitorName: "A",
      contactType: "phone",
      contactValue: "123",
      propertyType: "residential_villa",
      sourcePage: "residential",
    },
  });
  expect(invalidRes.status()).toBe(422);
  const invalidJson = await invalidRes.json();
  expect(invalidJson.errorCode).toBe("VALIDATION_ERROR");
  expect(invalidJson.fieldErrors.visitorName).toBeTruthy();
  expect(invalidJson.fieldErrors.contactValue).toBeTruthy();

  // 4. Honeypot bot submission -> 202 silent drop
  const botRes = await request.post("/api/enquiries", {
    headers: {
      "Idempotency-Key": "550e8400-e29b-41d4-a716-446655440001",
    },
    data: {
      visitorName: "Bot User",
      contactType: "phone",
      contactValue: "9823012345",
      propertyType: "residential_villa",
      sourcePage: "residential",
      websiteHoneypot: "https://spam.example",
    },
  });
  expect(botRes.status()).toBe(202);
});
