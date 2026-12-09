"use client";

import { useState } from "react";
import { BatteryCharging, Grid, Sun, ZapOff } from "lucide-react";

type SystemMode = "grid_tied" | "hybrid";
type GridState = "normal" | "outage";

export function PowerFlowDiagram() {
  const [mode, setMode] = useState<SystemMode>("grid_tied");
  const [gridState, setGridState] = useState<GridState>("normal");

  const isOutage = gridState === "outage";
  const isHybrid = mode === "hybrid";
  const homePowered = !isOutage || isHybrid;
  const solarActive = !isOutage || isHybrid;

  return (
    <section
      aria-labelledby="power-flow-heading"
      className="rounded-xl border border-[#E4E7E9] bg-[#F8FAF9] p-5 sm:p-7"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-block rounded-full bg-[#E6F0ED] px-3 py-1 text-xs font-semibold text-[#086957]">
            Interactive System Visual
          </span>
          <h3
            id="power-flow-heading"
            className="mt-2 font-heading text-xl font-bold text-[#113849] sm:text-2xl"
          >
            How Grid-Tied vs. Battery Hybrid Behaves in a Power Cut
          </h3>
          <p className="mt-1 text-sm text-[#405460]">
            Switch the system type and simulate a Goa grid outage to see how
            power flows in each setup.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div
            role="group"
            aria-label="System architecture"
            className="inline-flex rounded-lg border border-[#E4E7E9] bg-white p-1"
          >
            <button
              type="button"
              onClick={() => setMode("grid_tied")}
              aria-pressed={!isHybrid}
              className={`min-h-[44px] rounded-md px-3 text-xs font-semibold sm:text-sm ${
                !isHybrid
                  ? "bg-[#113849] text-white"
                  : "text-[#405460] hover:text-[#113849]"
              }`}
            >
              Grid-Tied (No Battery)
            </button>
            <button
              type="button"
              onClick={() => setMode("hybrid")}
              aria-pressed={isHybrid}
              className={`min-h-[44px] rounded-md px-3 text-xs font-semibold sm:text-sm ${
                isHybrid
                  ? "bg-[#086957] text-white"
                  : "text-[#405460] hover:text-[#113849]"
              }`}
            >
              Hybrid + Battery
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              setGridState((prev) => (prev === "normal" ? "outage" : "normal"))
            }
            className={`min-h-[48px] inline-flex items-center gap-2 rounded-lg border px-3.5 text-xs font-semibold transition-colors sm:text-sm ${
              isOutage
                ? "border-[#EC522E] bg-[#FEF3F2] text-[#B42318]"
                : "border-[#E4E7E9] bg-white text-[#113849] hover:bg-[#E6F0ED]"
            }`}
          >
            {isOutage ? (
              <>
                <ZapOff className="h-4 w-4" aria-hidden="true" />
                Grid: Power Cut (Tap to Restore)
              </>
            ) : (
              <>
                <Grid className="h-4 w-4 text-[#086957]" aria-hidden="true" />
                Simulate Monsoon Power Cut
              </>
            )}
          </button>
        </div>
      </div>

      {/* Crisp Architectural SVG Schematic */}
      <div className="mt-6 overflow-hidden rounded-lg border border-[#E4E7E9] bg-white p-4">
        <svg
          viewBox="0 0 720 230"
          className="h-auto w-full"
          role="img"
          aria-label={`Diagram showing ${
            isHybrid ? "Hybrid solar with battery" : "Grid-tied solar"
          } when grid power is ${isOutage ? "offline" : "normal"}`}
        >
          {/* Connection Paths */}
          {/* Panels -> Inverter */}
          <line
            x1="150"
            y1="82"
            x2="290"
            y2="82"
            stroke={solarActive ? "#F29430" : "#CFD4D7"}
            strokeWidth="4"
            strokeDasharray={solarActive ? undefined : "6 6"}
          />
          {/* Inverter -> Home Loads */}
          <line
            x1="430"
            y1="82"
            x2="565"
            y2="82"
            stroke={homePowered ? "#086957" : "#CFD4D7"}
            strokeWidth="4"
            strokeDasharray={homePowered ? undefined : "6 6"}
          />
          {/* Inverter -> GED Grid */}
          <line
            x1="360"
            y1="122"
            x2="360"
            y2="178"
            stroke={isOutage ? "#EC522E" : "#113849"}
            strokeWidth="3.5"
            strokeDasharray={isOutage ? "5 5" : undefined}
          />
          {/* Hybrid Battery Branch */}
          {isHybrid && (
            <line
              x1="290"
              y1="100"
              x2="150"
              y2="172"
              stroke="#086957"
              strokeWidth="3.5"
            />
          )}

          {/* Node 1: Rooftop Solar */}
          <rect
            x="20"
            y="38"
            width="130"
            height="86"
            rx="10"
            fill={solarActive ? "#FFF7ED" : "#F8FAF9"}
            stroke={solarActive ? "#F29430" : "#CFD4D7"}
            strokeWidth="2"
          />
          <text
            x="85"
            y="72"
            textAnchor="middle"
            className="fill-[#113849] text-[13px] font-bold"
          >
            Rooftop Panels
          </text>
          <text
            x="85"
            y="94"
            textAnchor="middle"
            className="fill-[#405460] text-[11px]"
          >
            {solarActive ? "Generating DC" : "Paused (Safety)"}
          </text>

          {/* Node 2: Inverter */}
          <rect
            x="290"
            y="34"
            width="140"
            height="90"
            rx="10"
            fill={solarActive ? "#E6F0ED" : "#FEF3F2"}
            stroke={solarActive ? "#086957" : "#EC522E"}
            strokeWidth="2"
          />
          <text
            x="360"
            y="68"
            textAnchor="middle"
            className="fill-[#113849] text-[13px] font-bold"
          >
            {isHybrid ? "Hybrid Inverter" : "Grid Inverter"}
          </text>
          <text
            x="360"
            y="90"
            textAnchor="middle"
            fill={solarActive ? "#086957" : "#B42318"}
            className="text-[11px] font-semibold"
          >
            {solarActive
              ? isOutage
                ? "Islanded Backup ON"
                : "Synced to Grid"
              : "Auto-Shutoff (Safety)"}
          </text>

          {/* Node 3: Property Loads */}
          <rect
            x="565"
            y="38"
            width="135"
            height="86"
            rx="10"
            fill={homePowered ? "#E6F0ED" : "#FEF3F2"}
            stroke={homePowered ? "#086957" : "#CFD4D7"}
            strokeWidth="2"
          />
          <text
            x="632"
            y="72"
            textAnchor="middle"
            className="fill-[#113849] text-[13px] font-bold"
          >
            Your Property
          </text>
          <text
            x="632"
            y="94"
            textAnchor="middle"
            fill={homePowered ? "#086957" : "#B42318"}
            className="text-[11px] font-semibold"
          >
            {homePowered
              ? isOutage
                ? "Priority Circuits ON"
                : "Solar + Grid Powered"
              : "No Power"}
          </text>

          {/* Node 4: GED Net Meter Grid */}
          <rect
            x="275"
            y="168"
            width="170"
            height="48"
            rx="8"
            fill={isOutage ? "#FEF3F2" : "#F8FAF9"}
            stroke={isOutage ? "#EC522E" : "#113849"}
            strokeWidth="1.8"
          />
          <text
            x="360"
            y="197"
            textAnchor="middle"
            fill={isOutage ? "#B42318" : "#113849"}
            className="text-[12px] font-semibold"
          >
            {isOutage ? "GED Grid: OFFLINE" : "GED Net Meter (Export/Import)"}
          </text>

          {/* Node 5: Battery (Hybrid only) */}
          {isHybrid ? (
            <>
              <rect
                x="20"
                y="152"
                width="145"
                height="62"
                rx="8"
                fill="#E6F0ED"
                stroke="#086957"
                strokeWidth="2"
              />
              <text
                x="92"
                y="179"
                textAnchor="middle"
                className="fill-[#113849] text-[12px] font-bold"
              >
                LFP Battery Bank
              </text>
              <text
                x="92"
                y="198"
                textAnchor="middle"
                className="fill-[#086957] text-[11px] font-semibold"
              >
                {isOutage ? "Supplying Backup" : "Charging Surplus"}
              </text>
            </>
          ) : (
            <text
              x="92"
              y="188"
              textAnchor="middle"
              className="fill-[#74838B] text-[11px]"
            >
              No Battery Storage
            </text>
          )}
        </svg>
      </div>

      {/* Plain-English Takeaway */}
      <div
        className={`mt-4 flex items-start gap-3 rounded-lg border p-4 text-sm ${
          !isHybrid && isOutage
            ? "border-[#FECDCA] bg-[#FEF3F2] text-[#7A271A]"
            : "border-[#D7E6E2] bg-[#E6F0ED]/60 text-[#113849]"
        }`}
      >
        {isHybrid ? (
          <BatteryCharging className="mt-0.5 h-5 w-5 shrink-0 text-[#086957]" aria-hidden="true" />
        ) : (
          <Sun className="mt-0.5 h-5 w-5 shrink-0 text-[#EC522E]" aria-hidden="true" />
        )}
        <p>
          {!isHybrid && !isOutage && (
            <>
              <strong>Grid-Tied (Normal Grid):</strong> Daytime solar runs your
              home first, and surplus units export through your bi-directional
              GED net meter for bill credit. Lowest upfront cost.
            </>
          )}
          {!isHybrid && isOutage && (
            <>
              <strong>Why Grid-Tied shuts off during an outage:</strong> Even in
              bright sunlight, standard grid-tied inverters disconnect automatically
              so power cannot back-feed onto utility lines while lineworkers
              repair faults. Add a hybrid battery if outage backup matters.
            </>
          )}
          {isHybrid && !isOutage && (
            <>
              <strong>Hybrid + Battery (Normal Grid):</strong> Solar powers your
              home, tops up your LFP battery bank, and exports any remaining
              surplus to the GED grid.
            </>
          )}
          {isHybrid && isOutage && (
            <>
              <strong>Hybrid + Battery (Power Cut):</strong> The inverter safely
              isolates your property from the dead utility line and keeps fans,
              lights, Wi-Fi, refrigerator, or reception systems running from
              solar + battery.
            </>
          )}
        </p>
      </div>
    </section>
  );
}
