import {
  maskContact,
  normalizeEmailAddress,
  normalizePhoneNumber,
  parseAndNormalizeEnquiry,
} from "@/lib/validation/enquiry";

describe("Enquiry Validation & Normalization", () => {
  describe("normalizePhoneNumber", () => {
    it("normalizes 10-digit Indian mobile numbers to +91 E.164", () => {
      expect(normalizePhoneNumber("9823012345")).toEqual({
        ok: true,
        normalized: "+919823012345",
      });
      expect(normalizePhoneNumber(" 98230-12345 ")).toEqual({
        ok: true,
        normalized: "+919823012345",
      });
      expect(normalizePhoneNumber("09823012345")).toEqual({
        ok: true,
        normalized: "+919823012345",
      });
      expect(normalizePhoneNumber("91 98230 12345")).toEqual({
        ok: true,
        normalized: "+919823012345",
      });
      expect(normalizePhoneNumber("+91 (982) 301-2345")).toEqual({
        ok: true,
        normalized: "+919823012345",
      });
    });

    it("accepts valid international E.164 numbers", () => {
      expect(normalizePhoneNumber("+447911123456")).toEqual({
        ok: true,
        normalized: "+447911123456",
      });
    });

    it("rejects invalid Indian mobile prefixes or short numbers", () => {
      expect(normalizePhoneNumber("1234567890").ok).toBe(false);
      expect(normalizePhoneNumber("98230").ok).toBe(false);
      expect(normalizePhoneNumber("abc").ok).toBe(false);
    });
  });

  describe("normalizeEmailAddress", () => {
    it("lowercases and trims valid emails", () => {
      expect(normalizeEmailAddress("  Rohan.Naik@Example.COM ")).toEqual({
        ok: true,
        normalized: "rohan.naik@example.com",
      });
    });

    it("rejects malformed emails", () => {
      expect(normalizeEmailAddress("rohan@invalid").ok).toBe(false);
      expect(normalizeEmailAddress("not-an-email").ok).toBe(false);
    });

    it("rejects email addresses longer than the supported maximum", () => {
      const tooLongEmail = `${"a".repeat(250)}@example.com`;
      expect(normalizeEmailAddress(tooLongEmail).ok).toBe(false);
    });
  });

  describe("parseAndNormalizeEnquiry", () => {
    it.each([null, undefined, [], "not-an-object", 42])(
      "rejects malformed top-level payloads: %p",
      (raw) => {
        expect(parseAndNormalizeEnquiry(raw).ok).toBe(false);
      }
    );

    it("accepts a complete valid residential phone enquiry and strips control chars", () => {
      const res = parseAndNormalizeEnquiry({
        visitorName: "  Rohan\u0007 Naik  ",
        contactType: "phone",
        contactValue: "98230 12345",
        propertyType: "residential_villa",
        sourcePage: "residential",
        estimatorContext: {
          monthlyBillInr: 4500,
          outageFrequency: "moderate",
          roofType: "sloped_tile",
        },
      });

      expect(res.ok).toBe(true);
      if (res.ok) {
        expect(res.data.visitorName).toBe("Rohan Naik");
        expect(res.data.contactValue).toBe("+919823012345");
        expect(res.data.contactRaw).toBe("98230 12345");
      }
    });

    it("returns field-level errors on invalid inputs and rejects unknown propertyType", () => {
      const res = parseAndNormalizeEnquiry({
        visitorName: "A",
        contactType: "email",
        contactValue: "bad-email",
        propertyType: "spaceship",
        sourcePage: "commercial",
      });

      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.fieldErrors.visitorName).toBeDefined();
        expect(res.fieldErrors.contactValue).toBeDefined();
        expect(res.fieldErrors.propertyType).toBeDefined();
      }
    });

    it("rejects names that become blank or too short after control characters are removed", () => {
      const base = {
        contactType: "phone",
        contactValue: "9823012345",
        propertyType: "residential_villa",
        sourcePage: "residential",
      };

      for (const visitorName of ["\u0000\u0000", "A\u0000"]) {
        const result = parseAndNormalizeEnquiry({ ...base, visitorName });
        expect(result.ok).toBe(false);
        if (!result.ok) {
          expect(result.fieldErrors.visitorName).toBe(
            "Name must be at least 2 characters."
          );
        }
      }
    });

    it("accepts the name length boundaries and rejects overlong names", () => {
      const base = {
        contactType: "phone",
        contactValue: "9823012345",
        propertyType: "residential_villa",
        sourcePage: "residential",
      };

      expect(parseAndNormalizeEnquiry({ ...base, visitorName: "Li" }).ok).toBe(
        true
      );
      expect(
        parseAndNormalizeEnquiry({
          ...base,
          visitorName: "N".repeat(100),
        }).ok
      ).toBe(true);

      const tooLong = parseAndNormalizeEnquiry({
        ...base,
        visitorName: "N".repeat(101),
      });
      expect(tooLong.ok).toBe(false);
      if (!tooLong.ok) {
        expect(tooLong.fieldErrors.visitorName).toBeDefined();
      }
    });

    it("rejects unknown estimator fields and values outside the declared bounds", () => {
      const base = {
        visitorName: "Rohan Naik",
        contactType: "phone",
        contactValue: "9823012345",
        propertyType: "residential_villa",
        sourcePage: "residential",
      };

      const unknownField = parseAndNormalizeEnquiry({
        ...base,
        estimatorContext: { internalNote: "unexpected" },
      });
      expect(unknownField.ok).toBe(false);

      const outOfBounds = parseAndNormalizeEnquiry({
        ...base,
        estimatorContext: { monthlyBillInr: 499 },
      });
      expect(outOfBounds.ok).toBe(false);
    });
  });

  describe("maskContact", () => {
    it("masks phones and emails safely", () => {
      expect(maskContact("phone", "+919823012345")).toBe("+91******2345");
      expect(maskContact("email", "rohan@example.com")).toBe("ro***@example.com");
    });
  });
});
