import { createHash } from "node:crypto";

/**
 * Deterministically serializes JSON values by sorting object keys recursively
 * so semantically identical payloads produce identical SHA-256 hashes.
 */
export function canonicalStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(",")}]`;
  }

  const record = value as Record<string, unknown>;
  const sortedKeys = Object.keys(record)
    .filter((k) => record[k] !== undefined)
    .sort();

  const entries = sortedKeys.map(
    (key) => `${JSON.stringify(key)}:${canonicalStringify(record[key])}`
  );
  return `{${entries.join(",")}}`;
}

export function sha256Hex(input: string): string {
  return createHash("sha256").update(input, "utf8").digest("hex");
}

export function hashCanonicalPayload(payload: unknown): string {
  return sha256Hex(canonicalStringify(payload));
}

export function isRateLimitSaltValid(): boolean {
  const salt = process.env.RATE_LIMIT_SALT?.trim();
  return process.env.NODE_ENV !== "production" || Boolean(salt && salt.length >= 32);
}

export function hashIpAddress(ip: string | null | undefined): string | null {
  if (!ip) return null;
  const trimmed = ip.trim();
  if (!trimmed) return null;
  const configuredSalt = process.env.RATE_LIMIT_SALT?.trim();
  if (!isRateLimitSaltValid()) {
    throw new Error(
      "RATE_LIMIT_SALT must contain at least 32 characters in production."
    );
  }
  const salt = configuredSalt || "suncoast-dev-fallback-salt";
  return sha256Hex(`${salt}:${trimmed}`);
}
