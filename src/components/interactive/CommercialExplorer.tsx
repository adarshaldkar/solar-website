"use client";

import { useState } from "react";
import { ArrowDown, Info, SunMedium, Wrench } from "lucide-react";
import {
  calculateCommercialEstimate,
  type BackupType,
  type DaytimeLoadDriver,
  type HospitalityScale,
} from "@/lib/calculators/solarSizing";
import type { EstimatorContextRecord } from "@/server/db/schema";

interface CommercialExplorerProps {
  onApplyProfile: (ctx: EstimatorContextRecord) => void;
}

export function CommercialExplorer({ onApplyProfile }: CommercialExplorerProps) {
  const [propertyScale, setPropertyScale] =
    useState<HospitalityScale>("medium_20_45");
  const [daytimeLoadDriver, setDaytimeLoadDriver] =
    useState<DaytimeLoadDriver>("hvac_cooling");
  const [backupPower, setBackupPower] = useState<BackupType>("dg_set");

  const estimate = calculateCommercialEstimate({
    propertyScale,
    daytimeLoadDriver,
    backupPower,
  });

  function handleApply() {
    onApplyProfile({
      propertyScale,
      daytimeLoadDriver,
      backupPower,
      suggestedSystem: "Commercial 3-Phase Rooftop Solar",
      suggestedKwRange: estimate.suggestedKwRange,
    });
    const el = document.getElementById("site-visit-form");
    el?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section
      id="explorer"
      aria-labelledby="comm-explorer-heading"
      className="scroll-mt-24 rounded-xl border border-[#E4E7E9] bg-[#F8FAF9] p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-block rounded-full bg-[#E6F0ED] px-3 py-1 text-xs font-semibold text-[#086957]">
          Interactive Hospitality Load Explorer
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-3 py-1 text-xs font-semibold text-[#9A3412] border border-[#FED7AA]">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          Illustrative Sizing Guide
        </span>
      </div>

      <h2
        id="comm-explorer-heading"
        className="mt-3 font-heading text-2xl font-bold text-[#113849]"
      >
        Match Your Property&apos;s Daytime Load &amp; Backup Architecture
      </h2>
      <p className="mt-1 text-sm text-[#405460]">
        Select your room count, primary daytime electricity draw, and existing
        backup setup to review integration requirements before a survey.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <div className="rounded-lg border border-[#E4E7E9] bg-white p-4">
            <p className="text-sm font-semibold text-[#113849]">
              Property scale
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {(
                [
                  { id: "small_10_20", label: "10–20 rooms" },
                  { id: "medium_20_45", label: "20–45 rooms" },
                  { id: "large_45_plus", label: "45+ rooms" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPropertyScale(opt.id)}
                  aria-pressed={propertyScale === opt.id}
                  className={`min-h-[48px] rounded-md border px-2 text-xs font-semibold sm:text-sm ${
                    propertyScale === opt.id
                      ? "border-[#086957] bg-[#E6F0ED] text-[#086957]"
                      : "border-[#E4E7E9] bg-white text-[#233B48] hover:border-[#113849]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[#E4E7E9] bg-white p-4">
            <p className="text-sm font-semibold text-[#113849]">
              Heaviest daytime electrical load
            </p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
              {(
                [
                  { id: "hvac_cooling", label: "AC / VRV Cooling" },
                  { id: "pool_kitchen", label: "Pool & Kitchen" },
                  { id: "laundry_cold", label: "Laundry & Cold Room" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDaytimeLoadDriver(opt.id)}
                  aria-pressed={daytimeLoadDriver === opt.id}
                  className={`min-h-[48px] rounded-md border px-3 text-xs font-semibold ${
                    daytimeLoadDriver === opt.id
                      ? "border-[#113849] bg-[#113849] text-white"
                      : "border-[#E4E7E9] bg-white text-[#233B48] hover:border-[#113849]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[#E4E7E9] bg-white p-4">
            <p className="text-sm font-semibold text-[#113849]">
              Existing backup power
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {(
                [
                  { id: "dg_set", label: "Diesel Generator" },
                  { id: "inverter", label: "Inverter Bank" },
                  { id: "grid_only", label: "Grid Only" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBackupPower(opt.id)}
                  aria-pressed={backupPower === opt.id}
                  className={`min-h-[48px] rounded-md border px-2 text-xs font-semibold ${
                    backupPower === opt.id
                      ? "border-[#086957] bg-[#E6F0ED] text-[#086957]"
                      : "border-[#E4E7E9] bg-white text-[#233B48] hover:border-[#113849]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#D7E6E2] bg-white p-5 sm:p-6 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#E4E7E9] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#086957]">
                  Illustrative Roof Plant Range
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-[#113849] tabular-nums">
                  {estimate.suggestedKwRange}
                </p>
              </div>
              <div className="text-right tabular-nums">
                <p className="text-xs text-[#405460]">Clear Roof Needed</p>
                <p className="font-heading text-base font-bold text-[#EC522E]">
                  {estimate.approxRoofSqFtRange}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm text-[#233B48]">
              <div className="flex items-start gap-2.5">
                <SunMedium
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#F29430]"
                  aria-hidden="true"
                />
                <p>{estimate.primaryMatchNote}</p>
              </div>
              <div className="flex items-start gap-2.5">
                <Wrench
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#086957]"
                  aria-hidden="true"
                />
                <p>{estimate.integrationNote}</p>
              </div>
            </div>

            <p className="rounded-md bg-[#F8FAF9] p-3 text-xs text-[#405460]">
              {estimate.assumptionsNote}
            </p>
          </div>

          <button
            type="button"
            onClick={handleApply}
            className="mt-5 min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#086957] px-5 text-sm font-semibold text-white hover:bg-[#065345]"
          >
            Attach this profile to my site visit request
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
