"use client";

import { useState } from "react";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { CommercialExplorer } from "@/components/interactive/CommercialExplorer";
import { FacilityFaqAccordion } from "@/components/interactive/FacilityFaqAccordion";
import type { EstimatorContextRecord } from "@/server/db/schema";

const COMMERCIAL_PROPERTY_OPTIONS = [
  "commercial_resort_hotel",
  "commercial_guesthouse",
  "commercial_restaurant_cafe",
  "commercial_other",
] as const;

export function CommercialExperience() {
  const [estimatorContext, setEstimatorContext] =
    useState<EstimatorContextRecord>({});

  return (
    <div className="space-y-12">
      <CommercialExplorer onApplyProfile={setEstimatorContext} />
      <FacilityFaqAccordion />
      <SiteVisitForm
        sourcePage="commercial"
        defaultPropertyType="commercial_resort_hotel"
        propertyOptions={COMMERCIAL_PROPERTY_OPTIONS}
        heading="Schedule a Hospitality Solar & Roof Assessment"
        subheading="Share your contact details from your phone. Our Goa commercial engineering team will coordinate a discreet survey around your property operations."
        estimatorContext={estimatorContext}
        onClearContext={() => setEstimatorContext({})}
      />
    </div>
  );
}
