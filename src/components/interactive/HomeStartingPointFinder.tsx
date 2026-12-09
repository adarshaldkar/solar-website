"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Home } from "lucide-react";

type PropertyChoice = "home" | "hospitality";
type GoalChoice = "lower_bill" | "outage_backup" | "daytime_dg";

export function HomeStartingPointFinder() {
  const [property, setProperty] = useState<PropertyChoice>("home");
  const [goal, setGoal] = useState<GoalChoice>("lower_bill");

  const isHome = property === "home";
  const targetHref = isHome
    ? "/residential-solar-goa#advisor"
    : "/commercial-solar-goa#explorer";

  const recommendation = (() => {
    if (isHome && goal === "outage_backup") {
      return {
        title: "Start with Hybrid Home Solar + Battery Sizing",
        body: "Standard grid-tied systems shut down during grid faults. Explore our battery backup guide to see when LFP storage is worth the upgrade.",
        cta: "Explore Home Solar & Battery Backup",
      };
    }
    if (isHome) {
      return {
        title: "Start with Residential Grid-Tied & Net Metering",
        body: "Check how your monthly Goa Electricity Department (GED) bill translates into illustrative kWp capacity and what to keep ready for a survey.",
        cta: "Estimate Home Solar Size",
      };
    }
    if (goal === "daytime_dg") {
      return {
        title: "Start with Hospitality Daytime Load & DG Offset",
        body: "See how rooftop solar aligns with midday AC, pool, and kitchen loads and integrates safely alongside your property's diesel generator.",
        cta: "Explore Hotel & Resort Solar",
      };
    }
    return {
      title: "Start with Commercial Hospitality Solar Assessment",
      body: "Review waterproofing, coastal mounting, and guest-friendly phased installation answers tailored for Goa hotels, resorts, and guesthouses.",
      cta: "Open Commercial Solar Guide",
    };
  })();

  return (
    <section
      aria-labelledby="finder-heading"
      className="rounded-xl border border-[#E4E7E9] bg-[#F8FAF9] p-5 sm:p-8"
    >
      <div className="max-w-2xl">
        <span className="inline-block rounded-full bg-[#E6F0ED] px-3 py-1 text-xs font-semibold text-[#086957]">
          20-Second Starting Point Finder
        </span>
        <h2
          id="finder-heading"
          className="mt-2 font-heading text-2xl font-bold text-[#113849]"
        >
          Not sure where to start? Pick your property and priority.
        </h2>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-[#113849]">
            1. What kind of property in Goa?
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setProperty("home");
                if (goal === "daytime_dg") setGoal("lower_bill");
              }}
              aria-pressed={isHome}
              className={`min-h-[56px] flex items-center gap-2.5 rounded-lg border px-3.5 py-3 text-left text-sm font-semibold ${
                isHome
                  ? "border-[#086957] bg-[#E6F0ED] text-[#086957]"
                  : "border-[#E4E7E9] bg-white text-[#233B48] hover:border-[#113849]"
              }`}
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Home / Villa</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setProperty("hospitality");
                if (goal === "outage_backup") setGoal("daytime_dg");
              }}
              aria-pressed={!isHome}
              className={`min-h-[56px] flex items-center gap-2.5 rounded-lg border px-3.5 py-3 text-left text-sm font-semibold ${
                !isHome
                  ? "border-[#086957] bg-[#E6F0ED] text-[#086957]"
                  : "border-[#E4E7E9] bg-white text-[#233B48] hover:border-[#113849]"
              }`}
            >
              <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Hotel / Resort</span>
            </button>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-[#113849]">
            2. What matters most right now?
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setGoal("lower_bill")}
              aria-pressed={goal === "lower_bill"}
              className={`min-h-[48px] rounded-lg border px-3.5 text-sm font-medium ${
                goal === "lower_bill"
                  ? "border-[#113849] bg-[#113849] text-white"
                  : "border-[#E4E7E9] bg-white text-[#233B48] hover:border-[#113849]"
              }`}
            >
              Lower monthly GED bills
            </button>
            <button
              type="button"
              onClick={() => setGoal("outage_backup")}
              aria-pressed={goal === "outage_backup"}
              className={`min-h-[48px] rounded-lg border px-3.5 text-sm font-medium ${
                goal === "outage_backup"
                  ? "border-[#113849] bg-[#113849] text-white"
                  : "border-[#E4E7E9] bg-white text-[#233B48] hover:border-[#113849]"
              }`}
            >
              Monsoon power-cut backup
            </button>
            <button
              type="button"
              onClick={() => setGoal("daytime_dg")}
              aria-pressed={goal === "daytime_dg"}
              className={`min-h-[48px] rounded-lg border px-3.5 text-sm font-medium ${
                goal === "daytime_dg"
                  ? "border-[#113849] bg-[#113849] text-white"
                  : "border-[#E4E7E9] bg-white text-[#233B48] hover:border-[#113849]"
              }`}
            >
              Daytime AC &amp; DG diesel offset
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 rounded-lg border border-[#D7E6E2] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-heading text-base font-bold text-[#113849]">
            {recommendation.title}
          </p>
          <p className="mt-1 text-sm text-[#405460]">{recommendation.body}</p>
        </div>
        <Link
          href={targetHref}
          className="min-h-[48px] shrink-0 inline-flex items-center justify-center gap-2 rounded-md bg-[#086957] px-5 text-sm font-semibold text-white hover:bg-[#065345]"
        >
          {recommendation.cta}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
