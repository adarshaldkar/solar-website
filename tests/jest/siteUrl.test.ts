import { getSiteUrl } from "@/lib/siteUrl";

describe("getSiteUrl", () => {
  const originalEnvironment = {
    configuredUrl: process.env.NEXT_PUBLIC_SITE_URL,
    productionHost: process.env.VERCEL_PROJECT_PRODUCTION_URL,
    deploymentHost: process.env.VERCEL_URL,
  };

  afterEach(() => {
    if (originalEnvironment.configuredUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = originalEnvironment.configuredUrl;
    }

    if (originalEnvironment.productionHost === undefined) {
      delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    } else {
      process.env.VERCEL_PROJECT_PRODUCTION_URL =
        originalEnvironment.productionHost;
    }

    if (originalEnvironment.deploymentHost === undefined) {
      delete process.env.VERCEL_URL;
    } else {
      process.env.VERCEL_URL = originalEnvironment.deploymentHost;
    }
  });

  it("prefers the configured canonical URL and removes trailing slashes", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://solar.example.com///";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "vercel.example.com";

    expect(getSiteUrl()).toBe("https://solar.example.com");
  });

  it("uses the Vercel production host when no canonical URL is configured", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "solar.example.com";

    expect(getSiteUrl()).toBe("https://solar.example.com");
  });

  it("does not use a localhost URL as the canonical host on Vercel", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "solar.example.com";

    expect(getSiteUrl()).toBe("https://solar.example.com");
  });

  it("uses the current Vercel deployment host as the preview fallback", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    process.env.VERCEL_URL = "solar-preview.vercel.app";

    expect(getSiteUrl()).toBe("https://solar-preview.vercel.app");
  });

  it("keeps localhost as the local-development fallback", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    delete process.env.VERCEL_URL;

    expect(getSiteUrl()).toBe("http://localhost:3000");
  });
});
