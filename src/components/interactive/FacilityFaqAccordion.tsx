"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FACILITY_FAQS = [
  {
    q: "Will roof mounting holes cause water leaks during the Goa monsoon?",
    a: "We inspect slab waterproofing and roof framing first. On flat RCC roofs we evaluate non-penetrating ballasted or chemical-anchored pedestal mounts sealed with weather-grade waterproofing coats; on sloped metal or tiled roofs we use dedicated standing-seam clamps or under-tile brackets designed to shed heavy rain cleanly.",
  },
  {
    q: "Can installation be scheduled without disturbing resort guests?",
    a: "Yes. Most array pre-assembly happens off-site or in staging areas. Roof mounting and DC cabling are phased block-by-block during midday hours (typically 10 AM to 4 PM), and the main electrical tie-in shutdown is coordinated for a brief low-load window agreed with your facility manager.",
  },
  {
    q: "How does rooftop solar work alongside our diesel generator (DG set)?",
    a: "Standard grid-tied solar inverters shut down when grid power drops. If your hotel runs a DG set during outages, we integrate a DG–PV synchronization and reverse-power protection controller so solar can either stay safely isolated or throttle proportionally to protect the generator alternator.",
  },
  {
    q: "How do panels and structures hold up against coastal humidity and salt air?",
    a: "Coastal properties near beaches or estuaries need corrosion-conscious hardware: anodized aluminum rails, stainless-steel fasteners, weather-sealed DC junction enclosures, and elevated cable trays so standing rainwater never sits against conduits.",
  },
  {
    q: "What happens with GED approvals and tax/payback calculations?",
    a: "Suncoast handles technical feasibility and net/gross metering paperwork with the Goa Electricity Department (GED) and GEDA based on your sanctioned load. During the survey we model your daytime tariff offset against your actual electricity bills (illustrative commercial payback and depreciation benefits depend on your tax structure and tariff category).",
  },
];

export function FacilityFaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <section aria-labelledby="facility-faq-heading" className="space-y-4">
      <div>
        <h2
          id="facility-faq-heading"
          className="font-heading text-2xl font-bold text-[#113849]"
        >
          Questions Owners &amp; Facility Managers Ask Before Going Solar
        </h2>
        <p className="mt-1 text-sm text-[#405460]">
          Practical engineering answers for operating hotels, resorts, and
          guesthouses in Goa.
        </p>
      </div>

      <div className="divide-y divide-[#E4E7E9] rounded-xl border border-[#E4E7E9] bg-white">
        {FACILITY_FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#F8FAF9]"
              >
                <span className="font-heading text-base font-semibold text-[#113849]">
                  {item.q}
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#086957] transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 text-sm leading-relaxed text-[#405460]">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
