export function getSiteUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim();
  const configuredLocalhost =
    configuredUrl && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/i.test(configuredUrl);
  const baseUrl =
    (configuredUrl && !(vercelHost && configuredLocalhost) ? configuredUrl : "") ||
    (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

  return baseUrl.replace(/\/+$/, "");
}
