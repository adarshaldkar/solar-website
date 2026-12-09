import { z } from "zod";

export const PROPERTY_TYPES = [
  "residential_villa",
  "residential_rowhouse",
  "residential_apartment",
  "commercial_resort_hotel",
  "commercial_guesthouse",
  "commercial_restaurant_cafe",
  "commercial_other",
] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  residential_villa: "Independent Villa / Bungalow",
  residential_rowhouse: "Row House / Duplex",
  residential_apartment: "Apartment / Society Terrace",
  commercial_resort_hotel: "Boutique Resort / Hotel",
  commercial_guesthouse: "Guesthouse / Homestay",
  commercial_restaurant_cafe: "Restaurant / Beach Club / Cafe",
  commercial_other: "Other Commercial Facility",
};

export const CONTACT_TYPES = ["phone", "email"] as const;
export type ContactType = (typeof CONTACT_TYPES)[number];

export const SOURCE_PAGES = ["residential", "commercial"] as const;
export type SourcePage = (typeof SOURCE_PAGES)[number];

const INDIAN_MOBILE_10 = /^[6-9]\d{9}$/;
const INTERNATIONAL_E164 = /^\+[1-9]\d{7,14}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizePhoneNumber(
  raw: string
): { ok: true; normalized: string } | { ok: false; message: string } {
  const stripped = raw.trim().replace(/[\s\-().]/g, "");
  if (!stripped) {
    return { ok: false, message: "Please enter a phone or WhatsApp number." };
  }

  // Handle +91XXXXXXXXXX or 91XXXXXXXXXX or 0XXXXXXXXXX or 10-digit Indian mobile
  if (stripped.startsWith("+91")) {
    const local = stripped.slice(3);
    if (INDIAN_MOBILE_10.test(local)) {
      return { ok: true, normalized: `+91${local}` };
    }
    return {
      ok: false,
      message: "Enter a valid 10-digit Indian mobile number after +91.",
    };
  }

  if (stripped.startsWith("91") && stripped.length === 12) {
    const local = stripped.slice(2);
    if (INDIAN_MOBILE_10.test(local)) {
      return { ok: true, normalized: `+91${local}` };
    }
  }

  if (stripped.startsWith("0") && stripped.length === 11) {
    const local = stripped.slice(1);
    if (INDIAN_MOBILE_10.test(local)) {
      return { ok: true, normalized: `+91${local}` };
    }
  }

  if (INDIAN_MOBILE_10.test(stripped)) {
    return { ok: true, normalized: `+91${stripped}` };
  }

  if (INTERNATIONAL_E164.test(stripped)) {
    return { ok: true, normalized: stripped };
  }

  return {
    ok: false,
    message:
      "Enter a valid 10-digit Indian mobile/WhatsApp number (e.g. 9823012345) or include country code (+...).",
  };
}

export function normalizeEmailAddress(
  raw: string
): { ok: true; normalized: string } | { ok: false; message: string } {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) {
    return { ok: false, message: "Please enter an email address." };
  }
  if (cleaned.length > 254 || !EMAIL_REGEX.test(cleaned)) {
    return { ok: false, message: "Enter a valid email address (e.g. name@example.com)." };
  }
  return { ok: true, normalized: cleaned };
}

export function maskContact(type: ContactType, normalized: string): string {
  if (type === "phone") {
    if (normalized.length <= 6) return "******";
    return `${normalized.slice(0, 3)}******${normalized.slice(-4)}`;
  }

  const [local, domain] = normalized.split("@");
  if (!local || !domain) return "***";
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}***@${domain}`;
}

export const estimatorContextSchema = z
  .object({
    monthlyBillInr: z.number().int().min(500).max(500000).optional(),
    outageFrequency: z.enum(["rare", "moderate", "frequent"]).optional(),
    roofType: z.enum(["flat_rcc", "sloped_tile"]).optional(),
    propertyScale: z.string().trim().max(64).optional(),
    daytimeLoadDriver: z.string().trim().max(64).optional(),
    backupPower: z.string().trim().max(64).optional(),
    suggestedSystem: z.string().trim().max(80).optional(),
    suggestedKwRange: z.string().trim().max(40).optional(),
    notes: z.string().trim().max(240).optional(),
  })
  .strict();

export const enquirySubmissionSchema = z
  .object({
    visitorName: z
      .string({ required_error: "Please enter your name." })
      .trim()
      .transform((value) => value.replace(/[\u0000-\u001F\u007F]/g, "").trim())
      .pipe(
        z
          .string()
          .min(2, "Name must be at least 2 characters.")
          .max(100, "Name must be under 100 characters.")
      ),
    contactType: z.enum(CONTACT_TYPES, {
      errorMap: () => ({ message: "Choose Phone/WhatsApp or Email." }),
    }),
    contactValue: z
      .string({ required_error: "Please enter your phone/WhatsApp or email." })
      .trim()
      .min(1, "Please enter your phone/WhatsApp or email.")
      .max(254, "Contact detail is too long."),
    propertyType: z.enum(PROPERTY_TYPES, {
      errorMap: () => ({ message: "Please select a valid property type." }),
    }),
    sourcePage: z.enum(SOURCE_PAGES, {
      errorMap: () => ({ message: "Invalid source page." }),
    }),
    estimatorContext: estimatorContextSchema.optional().default({}),
    websiteHoneypot: z.string().max(200).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.contactType === "phone") {
      const res = normalizePhoneNumber(data.contactValue);
      if (!res.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["contactValue"],
          message: res.message,
        });
      }
    } else {
      const res = normalizeEmailAddress(data.contactValue);
      if (!res.ok) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["contactValue"],
          message: res.message,
        });
      }
    }
  });

export type EnquirySubmissionInput = z.infer<typeof enquirySubmissionSchema>;

export interface NormalizedEnquiry {
  visitorName: string;
  contactType: ContactType;
  contactValue: string;
  contactRaw: string;
  propertyType: PropertyType;
  sourcePage: SourcePage;
  estimatorContext: z.infer<typeof estimatorContextSchema>;
  websiteHoneypot: string;
}

export function parseAndNormalizeEnquiry(
  raw: unknown
):
  | { ok: true; data: NormalizedEnquiry }
  | { ok: false; fieldErrors: Record<string, string> } {
  const parsed = enquirySubmissionSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }

    // Ensure contactValue format feedback is always included even when other fields failed Zod's pre-check
    if (
      !fieldErrors.contactValue &&
      raw &&
      typeof raw === "object" &&
      "contactType" in raw &&
      "contactValue" in raw
    ) {
      const record = raw as Record<string, unknown>;
      if (
        (record.contactType === "phone" || record.contactType === "email") &&
        typeof record.contactValue === "string"
      ) {
        const contactRes =
          record.contactType === "phone"
            ? normalizePhoneNumber(record.contactValue)
            : normalizeEmailAddress(record.contactValue);
        if (!contactRes.ok) {
          fieldErrors.contactValue = contactRes.message;
        }
      }
    }

    return { ok: false, fieldErrors };
  }

  const val = parsed.data;
  const contactResult =
    val.contactType === "phone"
      ? normalizePhoneNumber(val.contactValue)
      : normalizeEmailAddress(val.contactValue);

  if (!contactResult.ok) {
    return {
      ok: false,
      fieldErrors: { contactValue: contactResult.message },
    };
  }

  return {
    ok: true,
    data: {
      visitorName: val.visitorName,
      contactType: val.contactType,
      contactValue: contactResult.normalized,
      contactRaw: val.contactValue.trim(),
      propertyType: val.propertyType,
      sourcePage: val.sourcePage,
      estimatorContext: val.estimatorContext,
      websiteHoneypot: val.websiteHoneypot,
    },
  };
}
