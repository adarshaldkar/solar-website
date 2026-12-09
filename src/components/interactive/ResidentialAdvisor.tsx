"use client";

import { useState } from "react";
import { ArrowDown, BatteryCharging, Info, ShieldCheck } from "lucide-react";
import {
  calculateResidentialEstimate,
  type OutageFrequency,
  type RoofStructure,
} from "@/lib/calculators/solarSizing";
import type { EstimatorContextRecord } from "@/server/db/schema";

interface ResidentialAdvisorProps {
  onApplyEstimate: (ctx: EstimatorContextRecord) => void;
}

export function ResidentialAdvisor({ onApplyEstimate }: ResidentialAdvisorProps) {
  const [monthlyBillInr, setMonthlyBillInr] = useState(4500);
  const [outageFrequency, setOutageFrequency] =
    useState<OutageFrequency>("moderate");
  const [roofType, setRoofType] = useState<RoofStructure>("flat_rcc");

  const estimate = calculateResidentialEstimate({
    monthlyBillInr,
    outageFrequency,
    roofType,
  });

  function handleApply() {
    onApplyEstimate({
      monthlyBillInr,
      outageFrequency,
      roofType,
      suggestedSystem: estimate.recommendedSystem,
      suggestedKwRange: estimate.suggestedKwRange,
    });
    const el = document.getElementById("site-visit-form");
    el?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <section
      id="advisor"
      aria-labelledby="res-advisor-heading"
      className="scroll-mt-24 rounded-xl border border-[#E4E7E9] bg-[#F8FAF9] p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-block rounded-full bg-[#E6F0ED] px-3 py-1 text-xs font-semibold text-[#086957]">
          Interactive Goa Home Advisor
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-3 py-1 text-xs font-semibold text-[#9A3412] border border-[#FED7AA]">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          Illustrative Estimate
        </span>
      </div>

      <h2
        id="res-advisor-heading"
        className="mt-3 font-heading text-2xl font-bold text-[#113849]"
      >
        Estimate Your Roof Size &amp; Decide on Battery Backup
      </h2>
      <p className="mt-1 text-sm text-[#405460]">
        Adjust your typical electricity bill, local power-cut frequency, and roof
        style to see which architecture fits your home best.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-5 lg:col-span-6">
          <div className="rounded-lg border border-[#E4E7E9] bg-white p-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="bill-slider"
                className="text-sm font-semibold text-[#113849]"
              >
                Typical Monthly GED Electricity Bill
              </label>
              <span className="tabular-nums rounded bg-[#E6F0ED] px-2.5 py-1 text-sm font-bold text-[#086957]">
                ₹{monthlyBillInr.toLocaleString("en-IN")} / mo
              </span>
            </div>
            <input
              id="bill-slider"
              type="range"
              min={1500}
              max={15000}
              step={500}
              value={monthlyBillInr}
              onChange={(e) => setMonthlyBillInr(Number(e.target.value))}
              className="mt-3 h-2 w-full cursor-pointer accent-[#086957]"
            />
            <div className="mt-1 flex justify-between text-xs text-[#405460] tabular-nums">
              <span>₹1,500</span>
              <span>₹8,000</span>
              <span>₹15,000+</span>
            </div>
          </div>

          <div className="rounded-lg border border-[#E4E7E9] bg-white p-4">
            <p className="text-sm font-semibold text-[#113849]">
              Power cuts in your locality
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {(
                [
                  { id: "rare", label: "Rare cuts" },
                  { id: "moderate", label: "Monsoon trips" },
                  { id: "frequent", label: "Frequent cuts" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setOutageFrequency(opt.id)}
                  aria-pressed={outageFrequency === opt.id}
                  className={`min-h-[48px] rounded-md border px-2 text-xs font-semibold sm:text-sm ${
                    outageFrequency === opt.id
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
              Primary roof surface
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRoofType("flat_rcc")}
                aria-pressed={roofType === "flat_rcc"}
                className={`min-h-[48px] rounded-md border px-3 text-xs font-semibold sm:text-sm ${
                  roofType === "flat_rcc"
                    ? "border-[#113849] bg-[#113849] text-white"
                    : "border-[#E4E7E9] bg-white text-[#233B48] hover:border-[#113849]"
                }`}
              >
                Flat RCC Terrace
              </button>
              <button
                type="button"
                onClick={() => setRoofType("sloped_tile")}
                aria-pressed={roofType === "sloped_tile"}
                className={`min-h-[48px] rounded-md border px-3 text-xs font-semibold sm:text-sm ${
                  roofType === "sloped_tile"
                    ? "border-[#113849] bg-[#113849] text-white"
                    : "border-[#E4E7E9] bg-white text-[#233B48] hover:border-[#113849]"
                }`}
              >
                Sloped Clay Tiles
              </button>
            </div>
          </div>
        </div>

        {/* Live Output */}
        <div className="flex flex-col justify-between rounded-xl border border-[#D7E6E2] bg-white p-5 sm:p-6 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#E4E7E9] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#086957]">
                  Suggested Option
                </p>
                <p className="mt-1 font-heading text-2xl font-bold text-[#113849]">
                  {estimate.recommendedSystem}
                </p>
              </div>
              <div className="text-right tabular-nums">
                <p className="text-xs text-[#405460]">Illustrative Bracket</p>
                <p className="font-heading text-xl font-bold text-[#EC522E]">
                  {estimate.suggestedKwRange}
                </p>
                <p className="text-xs text-[#405460]">
                  ~{estimate.approxRoofSqFt} sq ft clear roof
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm text-[#233B48]">
              <div className="flex items-start gap-2.5">
                <BatteryCharging
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#086957]"
                  aria-hidden="true"
                />
                <p>{estimate.batteryGuidance}</p>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#113849]"
                  aria-hidden="true"
                />
                <p>{estimate.roofGuidance}</p>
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
            Pre-fill this estimate into my site visit request
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
