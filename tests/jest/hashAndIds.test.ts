import {
  generateReferenceCode,
  generateUuidV7,
  isValidUuid,
} from "@/lib/ids";
import {
  canonicalStringify,
  hashCanonicalPayload,
  hashIpAddress,
} from "@/lib/security/hash";

function setNodeEnv(value: string | undefined) {
  if (value === undefined) {
    Reflect.deleteProperty(process.env, "NODE_ENV");
  } else {
    Reflect.set(process.env, "NODE_ENV", value);
  }
}

describe("IDs & Canonical Payload Hashing", () => {
  it("generates valid RFC 9562 UUIDv7 strings with time ordering", () => {
    const earlier = generateUuidV7(1_700_000_000_000);
    const later = generateUuidV7(1_700_000_005_000);

    expect(isValidUuid(earlier)).toBe(true);
    expect(isValidUuid(later)).toBe(true);
    expect(earlier[14]).toBe("7");
    expect(later > earlier).toBe(true);
  });

  it("generates SC-YYYY-XXXX reference codes", () => {
    const code = generateReferenceCode(2026);
    expect(code).toMatch(/^SC-2026-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4}$/);
  });

  it("produces identical hashes regardless of object key order", () => {
    const a = {
      visitorName: "Priya",
      estimatorContext: { roofType: "flat_rcc", monthlyBillInr: 4000 },
      contactType: "phone",
    };
    const b = {
      contactType: "phone",
      estimatorContext: { monthlyBillInr: 4000, roofType: "flat_rcc" },
      visitorName: "Priya",
    };

    expect(canonicalStringify(a)).toBe(canonicalStringify(b));
    expect(hashCanonicalPayload(a)).toBe(hashCanonicalPayload(b));
  });

  it("fails closed in production when the rate-limit salt is missing or too short", () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalSalt = process.env.RATE_LIMIT_SALT;
    setNodeEnv("production");

    try {
      delete process.env.RATE_LIMIT_SALT;
      expect(() => hashIpAddress("203.0.113.1")).toThrow(
        "RATE_LIMIT_SALT must contain at least 32 characters in production."
      );

      process.env.RATE_LIMIT_SALT = "too-short";
      expect(() => hashIpAddress("203.0.113.1")).toThrow(
        "RATE_LIMIT_SALT must contain at least 32 characters in production."
      );
    } finally {
      setNodeEnv(originalNodeEnv);
      if (originalSalt === undefined) delete process.env.RATE_LIMIT_SALT;
      else process.env.RATE_LIMIT_SALT = originalSalt;
    }
  });

  it("hashes IP addresses with the configured production salt", () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalSalt = process.env.RATE_LIMIT_SALT;
    setNodeEnv("production");
    process.env.RATE_LIMIT_SALT = "s".repeat(32);

    try {
      expect(hashIpAddress("203.0.113.1")).toMatch(/^[a-f0-9]{64}$/);
    } finally {
      setNodeEnv(originalNodeEnv);
      if (originalSalt === undefined) delete process.env.RATE_LIMIT_SALT;
      else process.env.RATE_LIMIT_SALT = originalSalt;
    }
  });
});
