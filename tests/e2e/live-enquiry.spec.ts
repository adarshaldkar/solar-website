import { expect, test } from "@playwright/test";

const liveVerificationEnabled =
  process.env.RUN_LIVE_ENQUIRY_E2E === "1" &&
  Boolean(process.env.DATABASE_URL?.trim()) &&
  Boolean(process.env.ADMIN_VIEW_TOKEN?.trim());

test("persists one dummy enquiry and deduplicates a real retry", async ({
  page,
  request,
}) => {
  test.skip(
    !liveVerificationEnabled,
    "Set RUN_LIVE_ENQUIRY_E2E=1, DATABASE_URL, and ADMIN_VIEW_TOKEN to run against a configured test database."
  );

  await page.goto("/residential-solar-goa");
  const suffix = Date.now().toString().slice(-5);
  const payload = {
    visitorName: `Assessment Dummy ${suffix}`,
    contactValue: `9${suffix}0000`,
  };
  await page.getByLabel(/Your Name/i).fill(payload.visitorName);
  await page.getByLabel(/Best Contact Method/i).fill(payload.contactValue);
  await page
    .getByRole("button", { name: "Independent Villa / Bungalow" })
    .click();

  const submissionResponse = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/enquiries") &&
      response.request().method() === "POST"
  );
  await page
    .getByRole("button", { name: /Request Free Goa Site Visit/i })
    .click();

  const response = await submissionResponse;
  expect(response.status()).toBe(201);
  const result = await response.json();
  expect(result.ok).toBe(true);
  expect(result.referenceCode).toMatch(/^SC-\d{4}-[A-Z0-9]{4}$/);
  await expect(page.getByText(`Reference: ${result.referenceCode}`)).toBeVisible();

  const originalRequest = response.request();
  const requestHeaders = originalRequest.headers();
  const idempotencyKey = requestHeaders["idempotency-key"];
  if (!idempotencyKey) {
    throw new Error("The live enquiry request did not include an idempotency key.");
  }

  const retryResponse = await request.post("/api/enquiries", {
    headers: { "Idempotency-Key": idempotencyKey },
    data: originalRequest.postDataJSON(),
  });
  expect(retryResponse.status()).toBe(200);
  expect(await retryResponse.json()).toMatchObject({
    ok: true,
    deduplicated: true,
    referenceCode: result.referenceCode,
  });

  const inboxResponse = await request.get("/api/enquiries", {
    headers: {
      Authorization: `Bearer ${process.env.ADMIN_VIEW_TOKEN}`,
    },
  });
  expect(inboxResponse.status()).toBe(200);
  const inbox = await inboxResponse.json();
  const matches = inbox.enquiries.filter(
    (enquiry: { referenceCode: string }) =>
      enquiry.referenceCode === result.referenceCode
  );
  expect(matches).toHaveLength(1);
});
