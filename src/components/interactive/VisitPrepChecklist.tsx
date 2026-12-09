"use client";

import { useState } from "react";
import { CheckSquare, Square } from "lucide-react";

const PREP_ITEMS = [
  {
    id: "ged_bill",
    title: "Your latest Goa Electricity Department (GED) bill",
    detail:
      "Helps us verify your sanctioned load, phase (1-phase vs. 3-phase), and 12-month unit usage.",
  },
  {
    id: "roof_access",
    title: "Safe access to the terrace or sloped roof",
    detail:
      "So our engineer can measure usable shadow-free area, parapet height, and structural condition.",
  },
  {
    id: "meter_board",
    title: "Meter box & main distribution board location",
    detail:
      "Lets us plan neat conduit routing for the inverter, ACDB/DCDB protection, and net meter.",
  },
  {
    id: "shade_notes",
    title: "Note any tall coconut palms or nearby shade",
    detail:
      "Tell us if trees or neighboring buildings shade part of the roof between 9 AM and 4 PM.",
  },
];

export function VisitPrepChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({
    ged_bill: true,
  });

  const doneCount = Object.values(checked).filter(Boolean).length;

  function toggle(id: string) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <section
      aria-labelledby="prep-heading"
      className="rounded-xl border border-[#E4E7E9] bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="prep-heading"
            className="font-heading text-2xl font-bold text-[#113849]"
          >
            What to Prepare Before Your Site Visit
          </h2>
          <p className="mt-1 text-sm text-[#405460]">
            Having these four items ready makes a 20-minute survey enough for an
            accurate engineering quote.
          </p>
        </div>
        <span className="tabular-nums rounded-full bg-[#E6F0ED] px-3 py-1 text-xs font-semibold text-[#086957]">
          {doneCount} of {PREP_ITEMS.length} ready
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {PREP_ITEMS.map((item) => {
          const isChecked = Boolean(checked[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              aria-pressed={isChecked}
              className={`min-h-[72px] flex items-start gap-3 rounded-lg border p-4 text-left ${
                isChecked
                  ? "border-[#086957] bg-[#E6F0ED]/50"
                  : "border-[#E4E7E9] bg-[#F8FAF9] hover:border-[#113849]"
              }`}
            >
              {isChecked ? (
                <CheckSquare
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#086957]"
                  aria-hidden="true"
                />
              ) : (
                <Square
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#74838B]"
                  aria-hidden="true"
                />
              )}
              <div>
                <p className="text-sm font-semibold text-[#113849]">
                  {item.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#405460]">
                  {item.detail}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
