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
    (enquiry: {
      referenceCode: string;
      propertyType: string;
      contactMasked: string;
      notificationStatus: string;
    }) =>
      enquiry.referenceCode === result.referenceCode
  );
  expect(matches).toHaveLength(1);

  const record = matches[0];
  if (!record) {
    throw new Error("The confirmed enquiry was not returned by the verification endpoint.");
  }
  const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (character) => {
      const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };
      return entities[character] ?? character;
    });

  await page.setContent(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>Suncoast live enquiry delivery proof</title>
        <style>
          body { background: #f3f6f5; color: #173847; font: 16px Arial, sans-serif; margin: 0; padding: 48px; }
          main { background: white; border: 1px solid #d8e2df; border-radius: 16px; margin: 0 auto; max-width: 720px; padding: 32px; }
          h1 { font-size: 26px; margin: 0 0 8px; }
          p { color: #52656d; line-height: 1.5; }
          .status { color: #087451; font-weight: 700; }
          dl { border-top: 1px solid #e3eae8; margin-top: 24px; }
          dl div { border-bottom: 1px solid #e3eae8; display: flex; gap: 24px; padding: 14px 0; }
          dt { color: #52656d; width: 180px; }
          dd { font-weight: 600; margin: 0; }
          small { color: #697980; display: block; margin-top: 24px; }
        </style>
      </head>
      <body>
        <main>
          <h1>Live enquiry delivery verified</h1>
          <p>Vercel preview: ${escapeHtml(process.env.PLAYWRIGHT_BASE_URL ?? "configured deployment")}</p>
          <p class="status">POST accepted · retry deduplicated · one stored record verified</p>
          <dl>
            <div><dt>Reference</dt><dd>${escapeHtml(record.referenceCode)}</dd></div>
            <div><dt>Property type</dt><dd>${escapeHtml(record.propertyType)}</dd></div>
            <div><dt>Contact</dt><dd>${escapeHtml(record.contactMasked)}</dd></div>
            <div><dt>Notification</dt><dd>${escapeHtml(record.notificationStatus)}</dd></div>
            <div><dt>Matching stored rows</dt><dd>${matches.length}</dd></div>
          </dl>
          <small>Test enquiry only. Contact details are masked; no credentials or unmasked personal data are shown.</small>
        </main>
      </body>
    </html>
  `);
  await page.screenshot({
    path: "doc/proofs/live-enquiry-database-proof.png",
    fullPage: true,
  });
});
