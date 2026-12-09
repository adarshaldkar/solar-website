"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, AlertCircle, Loader2, RotateCcw } from "lucide-react";
import {
  PROPERTY_TYPE_LABELS,
  parseAndNormalizeEnquiry,
  type ContactType,
  type PropertyType,
  type SourcePage,
} from "@/lib/validation/enquiry";
import type { EstimatorContextRecord } from "@/server/db/schema";

interface SiteVisitFormProps {
  sourcePage: SourcePage;
  defaultPropertyType: PropertyType;
  propertyOptions: readonly PropertyType[];
  heading: string;
  subheading: string;
  estimatorContext?: EstimatorContextRecord;
  onClearContext?: () => void;
}

function createClientUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function SiteVisitForm({
  sourcePage,
  defaultPropertyType,
  propertyOptions,
  heading,
  subheading,
  estimatorContext,
  onClearContext,
}: SiteVisitFormProps) {
  const idempotencyKeyRef = useRef<string>(createClientUuid());

  const [visitorName, setVisitorName] = useState("");
  const [contactType, setContactType] = useState<ContactType>("phone");
  const [contactValue, setContactValue] = useState("");
  const [propertyType, setPropertyType] =
    useState<PropertyType>(defaultPropertyType);
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{
    referenceCode: string;
    contactMasked: string;
    message: string;
    deduplicated?: boolean;
  } | null>(null);

  const hasContext =
    estimatorContext &&
    Object.values(estimatorContext).some((v) => v !== undefined && v !== "");

  // If visitor applies a fresh estimate after already submitting once, reopen form with a new Idempotency-Key
  useEffect(() => {
    if (hasContext && successResult) {
      idempotencyKeyRef.current = createClientUuid();
      setSuccessResult(null);
      setServerError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estimatorContext]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);

    const payload = {
      visitorName,
      contactType,
      contactValue,
      propertyType,
      sourcePage,
      estimatorContext: estimatorContext ?? {},
      websiteHoneypot,
    };

    // Fast client pre-validation using the exact same shared Zod rules as the server
    const clientCheck = parseAndNormalizeEnquiry(payload);
    if (!clientCheck.ok) {
      setFieldErrors(clientCheck.fieldErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (response.ok && data?.ok) {
        setSuccessResult({
          referenceCode: data.referenceCode,
          contactMasked: data.contactMasked || "",
          message: data.message,
          deduplicated: data.deduplicated,
        });
        return;
      }

      if (data?.fieldErrors) {
        setFieldErrors(data.fieldErrors);
      }

      if (data?.errorCode === "IDEMPOTENCY_MISMATCH") {
        idempotencyKeyRef.current = createClientUuid();
      }

      setServerError(
        data?.message ||
          "We could not submit your site-visit request. Please review your details and try again."
      );
    } catch {
      setServerError(
        "Network interruption while reaching Suncoast. Please tap Submit again — your request is protected against duplicate entries."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetForNew() {
    idempotencyKeyRef.current = createClientUuid();
    setVisitorName("");
    setContactValue("");
    setFieldErrors({});
    setServerError(null);
    setSuccessResult(null);
  }

  if (successResult) {
    return (
      <section
        id="site-visit-form"
        aria-live="polite"
        className="scroll-mt-24 rounded-xl border border-[#086957]/30 bg-[#E6F0ED] p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-6 w-6 shrink-0 text-[#086957]"
            aria-hidden="true"
          />
          <div className="space-y-2">
            <span className="inline-block rounded bg-white px-2.5 py-0.5 text-xs font-bold tracking-wide text-[#086957] tabular-nums">
              Reference: {successResult.referenceCode}
            </span>
            <h2 className="font-heading text-2xl font-bold text-[#113849]">
              Site-Visit Request Received
            </h2>
            <p className="text-sm leading-relaxed text-[#233B48]">
              {successResult.message}
            </p>
            {successResult.contactMasked && (
              <p className="text-xs text-[#405460]">
                Confirmation contact: <strong>{successResult.contactMasked}</strong>{" "}
                · Property:{" "}
                <strong>{PROPERTY_TYPE_LABELS[propertyType]}</strong>
              </p>
            )}
            <div className="pt-3">
              <button
                type="button"
                onClick={handleResetForNew}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-md border border-[#086957] bg-white px-4 text-sm font-semibold text-[#086957] hover:bg-[#F8FAF9]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Submit another request
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="site-visit-form"
      aria-labelledby="visit-form-heading"
      className="scroll-mt-24 rounded-xl border border-[#E4E7E9] bg-white p-5 shadow-xs sm:p-8"
    >
      <div className="max-w-xl">
        <span className="inline-block rounded-full bg-[#E6F0ED] px-3 py-1 text-xs font-semibold text-[#086957]">
          Goa Engineering Survey
        </span>
        <h2
          id="visit-form-heading"
          className="mt-2 font-heading text-2xl font-bold text-[#113849]"
        >
          {heading}
        </h2>
        <p className="mt-1 text-sm text-[#405460]">{subheading}</p>
      </div>

      {hasContext && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D7E6E2] bg-[#E6F0ED]/60 px-4 py-2.5 text-xs text-[#113849]">
          <span>
            <strong>Attached estimate:</strong>{" "}
            {[
              estimatorContext?.suggestedSystem,
              estimatorContext?.suggestedKwRange,
              estimatorContext?.monthlyBillInr
                ? `~₹${estimatorContext.monthlyBillInr.toLocaleString("en-IN")}/mo`
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
          {onClearContext && (
            <button
              type="button"
              onClick={onClearContext}
              className="font-semibold text-[#086957] underline underline-offset-2"
            >
              Clear
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        {/* Hidden Honeypot Trap */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden"
        >
          <label htmlFor={`honeypot-${sourcePage}`}>Company Website</label>
          <input
            id={`honeypot-${sourcePage}`}
            name="websiteHoneypot"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={websiteHoneypot}
            onChange={(e) => setWebsiteHoneypot(e.target.value)}
          />
        </div>

        {/* 1. Visitor Name */}
        <div>
          <label
            htmlFor="visitorName"
            className="block text-sm font-semibold text-[#113849]"
          >
            Your Name <span className="text-[#EC522E]">*</span>
          </label>
          <input
            id="visitorName"
            name="visitorName"
            type="text"
            autoComplete="name"
            required
            value={visitorName}
            onChange={(e) => {
              setVisitorName(e.target.value);
              if (fieldErrors.visitorName) {
                setFieldErrors((p) => ({ ...p, visitorName: "" }));
              }
            }}
            placeholder="e.g. Rohan Naik"
            aria-invalid={Boolean(fieldErrors.visitorName)}
            className={`mt-1.5 min-h-[48px] w-full rounded-lg border px-3.5 text-base text-[#113849] placeholder:text-[#74838B] focus:outline-none focus:ring-2 ${
              fieldErrors.visitorName
                ? "border-[#B42318] bg-[#FEF3F2] focus:ring-[#B42318]"
                : "border-[#CFD4D7] bg-white focus:border-[#086957] focus:ring-[#086957]/25"
            }`}
          />
          {fieldErrors.visitorName && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[#B42318]">
              {fieldErrors.visitorName}
            </p>
          )}
        </div>

        {/* 2. Single Segmented Contact Method (Phone / WhatsApp OR Email) */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="contactValue"
              className="block text-sm font-semibold text-[#113849]"
            >
              Best Contact Method <span className="text-[#EC522E]">*</span>
            </label>
            <div
              role="group"
              aria-label="Choose contact channel"
              className="inline-flex rounded-md border border-[#E4E7E9] bg-[#F8FAF9] p-0.5"
            >
              <button
                type="button"
                onClick={() => {
                  setContactType("phone");
                  setFieldErrors((p) => ({ ...p, contactValue: "" }));
                }}
                aria-pressed={contactType === "phone"}
                className={`min-h-[44px] rounded px-3 text-xs font-semibold ${
                  contactType === "phone"
                    ? "bg-[#113849] text-white"
                    : "text-[#405460] hover:text-[#113849]"
                }`}
              >
                Phone / WhatsApp
              </button>
              <button
                type="button"
                onClick={() => {
                  setContactType("email");
                  setFieldErrors((p) => ({ ...p, contactValue: "" }));
                }}
                aria-pressed={contactType === "email"}
                className={`min-h-[44px] rounded px-3 text-xs font-semibold ${
                  contactType === "email"
                    ? "bg-[#113849] text-white"
                    : "text-[#405460] hover:text-[#113849]"
                }`}
              >
                Email
              </button>
            </div>
          </div>

          <input
            id="contactValue"
            name="contactValue"
            type={contactType === "phone" ? "tel" : "email"}
            inputMode={contactType === "phone" ? "tel" : "email"}
            autoComplete={contactType === "phone" ? "tel" : "email"}
            required
            value={contactValue}
            onChange={(e) => {
              setContactValue(e.target.value);
              if (fieldErrors.contactValue) {
                setFieldErrors((p) => ({ ...p, contactValue: "" }));
              }
            }}
            placeholder={
              contactType === "phone"
                ? "10-digit mobile / WhatsApp (e.g. 9823012345)"
                : "you@domain.com"
            }
            aria-invalid={Boolean(fieldErrors.contactValue)}
            className={`mt-1.5 min-h-[48px] w-full rounded-lg border px-3.5 text-base text-[#113849] placeholder:text-[#74838B] focus:outline-none focus:ring-2 ${
              fieldErrors.contactValue
                ? "border-[#B42318] bg-[#FEF3F2] focus:ring-[#B42318]"
                : "border-[#CFD4D7] bg-white focus:border-[#086957] focus:ring-[#086957]/25"
            }`}
          />
          {fieldErrors.contactValue && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[#B42318]">
              {fieldErrors.contactValue}
            </p>
          )}
        </div>

        {/* 3. Property Type */}
        <div>
          <p className="block text-sm font-semibold text-[#113849]">
            Property Type <span className="text-[#EC522E]">*</span>
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {propertyOptions.map((option) => {
              const selected = propertyType === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setPropertyType(option);
                    if (fieldErrors.propertyType) {
                      setFieldErrors((p) => ({ ...p, propertyType: "" }));
                    }
                  }}
                  aria-pressed={selected}
                  className={`min-h-[48px] rounded-lg border px-3.5 py-2 text-left text-sm font-medium ${
                    selected
                      ? "border-[#086957] bg-[#E6F0ED] text-[#086957] font-semibold"
                      : "border-[#E4E7E9] bg-white text-[#233B48] hover:border-[#113849]"
                  }`}
                >
                  {PROPERTY_TYPE_LABELS[option]}
                </button>
              );
            })}
          </div>
          {fieldErrors.propertyType && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[#B42318]">
              {fieldErrors.propertyType}
            </p>
          )}
        </div>

        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] p-3.5 text-sm text-[#B42318]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[52px] w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#086957] px-6 text-base font-semibold text-white hover:bg-[#065345] disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#113849] focus-visible:ring-offset-2"
        >
          {submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              Sending Request...
            </>
          ) : (
            "Request Free Goa Site Visit"
          )}
        </button>

        <p className="text-xs text-[#405460]">
          Dummy/test mode note: Do not submit sensitive personal data during
          evaluation testing.
        </p>
      </form>
    </section>
  );
}
