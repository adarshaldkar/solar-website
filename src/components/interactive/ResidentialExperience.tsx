"use client";

import { useState } from "react";
import { SiteVisitForm } from "@/components/forms/SiteVisitForm";
import { PowerFlowDiagram } from "@/components/interactive/PowerFlowDiagram";
import { ResidentialAdvisor } from "@/components/interactive/ResidentialAdvisor";
import { VisitPrepChecklist } from "@/components/interactive/VisitPrepChecklist";
import type { EstimatorContextRecord } from "@/server/db/schema";

const RESIDENTIAL_PROPERTY_OPTIONS = [
  "residential_villa",
  "residential_rowhouse",
  "residential_apartment",
] as const;

export function ResidentialExperience() {
  const [estimatorContext, setEstimatorContext] =
    useState<EstimatorContextRecord>({});

  return (
    <div className="space-y-12">
      <ResidentialAdvisor onApplyEstimate={setEstimatorContext} />
      <PowerFlowDiagram />
      <VisitPrepChecklist />
      <SiteVisitForm
        sourcePage="residential"
        defaultPropertyType="residential_villa"
        propertyOptions={RESIDENTIAL_PROPERTY_OPTIONS}
        heading="Request a Home Solar Site Visit in Goa"
        subheading="Takes under 30 seconds from your phone. We confirm roof shading, GED net-metering feasibility, and whether battery backup is worth it for your feeder."
        estimatorContext={estimatorContext}
        onClearContext={() => setEstimatorContext({})}
      />
    </div>
  );
}
