import { expect, test } from "@playwright/test";

test.describe("Phase 4 Full-Stack & SEO E2E Verification", () => {
  test("verifies distinct SEO metadata, single H1, sitemap, robots, and zero overflow across all 3 pages", async ({
    page,
    request,
  }, testInfo) => {
    const tag = testInfo.project.name.includes("mobile") ? "mobile" : "desktop";

    const pages = [
      {
        path: "/",
        titleRegex: /Rooftop Solar Company in Goa/i,
        h1Regex: /Rooftop Solar Engineered for Goa/i,
        shot: `doc/proofs/phase4-home-${tag}.png`,
      },
      {
        path: "/residential-solar-goa",
        titleRegex: /Home Rooftop Solar with Battery Backup in Goa/i,
        h1Regex: /Home Rooftop Solar & Battery Backup for Goa Homeowners/i,
        shot: `doc/proofs/phase4-residential-${tag}.png`,
      },
      {
        path: "/commercial-solar-goa",
        titleRegex: /Solar Installation for Hotels & Resorts in Goa/i,
        h1Regex: /Rooftop Solar Installation for Hotels & Resorts in Goa/i,
        shot: `doc/proofs/phase4-commercial-${tag}.png`,
      },
    ];

    const seenTitles = new Set<string>();
    const seenDescriptions = new Set<string>();

    for (const p of pages) {
      await page.goto(p.path);
      const title = await page.title();
      expect(title).toMatch(p.titleRegex);
      seenTitles.add(title);

      const metaDesc = await page
        .locator('meta[name="description"]')
        .getAttribute("content");
      expect(metaDesc).toBeTruthy();
      seenDescriptions.add(metaDesc!);

      const h1Count = await page.locator("h1").count();
      expect(h1Count).toBe(1);
      await expect(page.locator("h1")).toHaveText(p.h1Regex);

      if (p.path === "/") {
        await expect(
          page.getByRole("button", { name: "Home / Villa" })
        ).toHaveAttribute("aria-pressed", "true");
      }

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);

      await page.screenshot({ path: p.shot, fullPage: true });
    }

    expect(seenTitles.size).toBe(3);
    expect(seenDescriptions.size).toBe(3);

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain("/residential-solar-goa");
    expect(sitemapText).toContain("/commercial-solar-goa");

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    expect(await robotsRes.text()).toContain("Disallow: /api/");
  });

  test("Residential flow: advisor -> pre-fill -> validation errors -> valid idempotent submission", async ({
    page,
  }, testInfo) => {
    const tag = testInfo.project.name.includes("mobile") ? "mobile" : "desktop";
    await page.goto("/residential-solar-goa");

    // 1. Interact with ResidentialAdvisor
    await page.getByRole("button", { name: "Frequent cuts" }).click();
    await expect(
      page.getByRole("button", { name: "Frequent cuts" })
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Sloped Clay Tiles" }).click();
    await expect(
      page.getByRole("button", { name: "Sloped Clay Tiles" })
    ).toHaveAttribute("aria-pressed", "true");
    const gridArchitecture = page.getByRole("button", {
      name: "Grid-Tied (No Battery)",
    });
    await expect(gridArchitecture).toHaveAttribute("aria-pressed", "true");
    expect((await gridArchitecture.boundingBox())?.height).toBeGreaterThanOrEqual(
      44
    );
    await expect(page.getByText("Hybrid (Solar + Battery)")).toBeVisible();
    await expect(page.getByText(/Illustrative Estimate/i)).toBeVisible();

    // 2. Pre-fill estimate into form
    await page
      .getByRole("button", {
        name: /Pre-fill this estimate into my site visit request/i,
      })
      .click();
    await expect(page.getByText(/Attached estimate:/i)).toBeVisible();
    const contactToggle = page.getByRole("button", {
      name: "Phone / WhatsApp",
    });
    expect((await contactToggle.boundingBox())?.height).toBeGreaterThanOrEqual(
      44
    );

    // 3. Submit invalid inputs -> expect inline field errors
    await page.getByLabel(/Your Name/i).fill("A");
    await page.getByLabel(/Best Contact Method/i).fill("123");
    await page
      .getByRole("button", { name: /Request Free Goa Site Visit/i })
      .click();

    await expect(
      page.getByText(/Name must be at least 2 characters/i)
    ).toBeVisible();
    await expect(
      page.getByText(/Enter a valid 10-digit Indian mobile/i)
    ).toBeVisible();

    if (tag === "mobile") {
      await page
        .locator("#site-visit-form")
        .screenshot({ path: "doc/proofs/phase4-form-validation-mobile.png" });
    }

    // 4. Fix inputs and verify outgoing POST /api/enquiries contract
    let capturedHeaders: Record<string, string> = {};
    let capturedPayload: Record<string, unknown> = {};

    await page.route("**/api/enquiries", async (route) => {
      const req = route.request();
      capturedHeaders = req.headers();
      capturedPayload = req.postDataJSON();
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          deduplicated: false,
          referenceCode: "SC-2026-DEMO",
          propertyType: "residential_villa",
          contactMasked: "+91******2345",
          message:
            "Site-visit request SC-2026-DEMO confirmed. Our Goa engineering team will reach out via phone/WhatsApp.",
        }),
      });
    });

    await page.getByLabel(/Your Name/i).fill("Rohan Naik");
    await page.getByLabel(/Best Contact Method/i).fill("9823012345");
    await page
      .getByRole("button", { name: /Request Free Goa Site Visit/i })
      .click();

    await expect(page.getByText("Reference: SC-2026-DEMO")).toBeVisible();
    await expect(page.getByText("Site-Visit Request Received")).toBeVisible();

    expect(capturedHeaders["idempotency-key"]).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(capturedPayload.visitorName).toBe("Rohan Naik");
    expect(capturedPayload.contactType).toBe("phone");
    expect(capturedPayload.sourcePage).toBe("residential");
    expect(
      (capturedPayload.estimatorContext as Record<string, unknown>)
        .suggestedSystem
    ).toBe("Hybrid (Solar + Battery)");

    if (tag === "mobile") {
      await page
        .locator("#site-visit-form")
        .screenshot({ path: "doc/proofs/phase4-form-success-mobile.png" });
    }
  });

  test("Commercial hospitality flow: load explorer -> FAQ -> email toggle -> submission", async ({
    page,
  }) => {
    await page.goto("/commercial-solar-goa");

    await page.getByRole("button", { name: "45+ rooms" }).click();
    await expect(
      page.getByRole("button", { name: "45+ rooms" })
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Pool & Kitchen" }).click();
    await expect(
      page.getByRole("button", { name: "Pool & Kitchen" })
    ).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("50–100+ kWp")).toBeVisible();

    // Open second FAQ question
    await page
      .getByRole("button", {
        name: /Can installation be scheduled without disturbing resort guests/i,
      })
      .click();
    await expect(
      page.getByText(/phased block-by-block during midday hours/i)
    ).toBeVisible();

    await page
      .getByRole("button", {
        name: /Attach this profile to my site visit request/i,
      })
      .click();

    await page.route("**/api/enquiries", async (route) => {
      const payload = route.request().postDataJSON();
      expect(payload.contactType).toBe("email");
      expect(payload.sourcePage).toBe("commercial");
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          deduplicated: false,
          referenceCode: "SC-2026-HTL1",
          propertyType: "commercial_resort_hotel",
          contactMasked: "ma***@resort.example",
          message: "Site-visit request SC-2026-HTL1 confirmed.",
        }),
      });
    });

    await page.getByLabel(/Your Name/i).fill("Meera Kamat");
    await page.getByRole("button", { name: "Email", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Email", exact: true })
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByLabel(/Best Contact Method/i).fill("manager@resort.example");
    await page
      .getByRole("button", { name: /Request Free Goa Site Visit/i })
      .click();

    await expect(page.getByText("Reference: SC-2026-HTL1")).toBeVisible();
  });
});
