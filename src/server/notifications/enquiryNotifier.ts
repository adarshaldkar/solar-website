import { Resend } from "resend";
import { PROPERTY_TYPE_LABELS, type PropertyType } from "@/lib/validation/enquiry";
import { logEvent } from "@/lib/logger";

export interface EnquiryNotificationPayload {
  referenceCode: string;
  visitorName: string;
  contactType: "phone" | "email";
  contactValue: string;
  propertyType: PropertyType;
  sourcePage: "residential" | "commercial";
  estimatorSummary?: string;
}

export async function sendEnquiryNotification(
  payload: EnquiryNotificationPayload
): Promise<"sent" | "failed" | "skipped"> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient = process.env.ENQUIRY_NOTIFY_EMAIL?.trim();

  if (!apiKey || !recipient) {
    return "skipped";
  }

  try {
    const resend = new Resend(apiKey);
    const propertyLabel =
      PROPERTY_TYPE_LABELS[payload.propertyType] ?? payload.propertyType;

    const lines = [
      `New Suncoast Site-Visit Enquiry (${payload.referenceCode})`,
      `----------------------------------------`,
      `Name: ${payload.visitorName}`,
      `Contact (${payload.contactType}): ${payload.contactValue}`,
      `Property Type: ${propertyLabel}`,
      `Source Page: ${payload.sourcePage}`,
      payload.estimatorSummary
        ? `Advisor Summary: ${payload.estimatorSummary}`
        : null,
      `Timestamp (UTC): ${new Date().toISOString()}`,
    ]
      .filter(Boolean)
      .join("\n");

    const { error } = await resend.emails.send({
      from: "Suncoast Test Inbox <onboarding@resend.dev>",
      to: [recipient],
      subject: `[Test Enquiry ${payload.referenceCode}] ${propertyLabel} — ${payload.visitorName}`,
      text: lines,
    });

    if (error) {
      logEvent("warn", "enquiry.notification_failed", {
        referenceCode: payload.referenceCode,
        reason: error.message,
      });
      return "failed";
    }

    return "sent";
  } catch (err) {
    logEvent("warn", "enquiry.notification_exception", {
      referenceCode: payload.referenceCode,
      reason: err instanceof Error ? err.message : "unknown_error",
    });
    return "failed";
  }
}
