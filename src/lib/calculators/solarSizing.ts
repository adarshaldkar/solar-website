export type OutageFrequency = "rare" | "moderate" | "frequent";
export type RoofStructure = "flat_rcc" | "sloped_tile";

export interface ResidentialSizingInput {
  monthlyBillInr: number;
  outageFrequency: OutageFrequency;
  roofType: RoofStructure;
}

export interface ResidentialSizingOutput {
  isIllustrative: true;
  suggestedKw: number;
  suggestedKwRange: string;
  approxRoofSqFt: number;
  recommendedSystem: "Grid-Tied Solar" | "Hybrid (Solar + Battery)";
  headlineReason: string;
  batteryGuidance: string;
  roofGuidance: string;
  assumptionsNote: string;
}

/**
 * Deterministic illustrative sizing model for Goa residential rooftops.
 * Note: Exact system sizing depends on sanctioned GED load, roof shading, and JERC tariff slab.
 */
export function calculateResidentialEstimate(
  input: ResidentialSizingInput
): ResidentialSizingOutput {
  const safeBill = Number.isFinite(input.monthlyBillInr)
    ? input.monthlyBillInr
    : 3000;
  const clampedBill = Math.max(1000, Math.min(30000, safeBill));

  // Illustrative planning band: ~₹1,300 monthly bill offset per 1 kWp under net metering
  const rawKw = clampedBill / 1300;
  const suggestedKw = Math.max(2, Math.min(10, Math.round(rawKw)));
  const lowerBound = Math.max(1, suggestedKw - 1);
  const suggestedKwRange = `${lowerBound}–${suggestedKw + 1} kWp`;
  const approxRoofSqFt = suggestedKw * 100;

  const needsBattery = input.outageFrequency !== "rare";
  const recommendedSystem = needsBattery
    ? "Hybrid (Solar + Battery)"
    : "Grid-Tied Solar";

  const headlineReason = needsBattery
    ? "Because your feeder experiences occasional or frequent outages, a hybrid inverter with LFP battery keeps priority home circuits running when the grid drops."
    : "With a stable grid feeder, a grid-tied system avoids battery cost and offsets your bill through Goa Electricity Department (GED) net metering.";

  const batteryGuidance =
    input.outageFrequency === "rare"
      ? "Battery optional: Standard grid-tied inverters automatically shut down during a power cut for line safety. Skip battery unless evening backup is a priority."
      : input.outageFrequency === "moderate"
        ? "Battery helpful for essentials: A compact LFP battery covers Wi-Fi, lights, fans, and fridge during monsoon feeder trips without oversizing."
        : "Battery strongly recommended: Frequent outages mean a grid-tied system alone would disconnect whenever the line fails; hybrid keeps daytime solar + backup active.";

  const roofGuidance =
    input.roofType === "sloped_tile"
      ? "Mangalore clay tile roofs require non-invasive tile-hook brackets and weatherproof flashing checks before monsoon winds."
      : "Flat RCC terraces allow tilted structures oriented south, provided parapet shading and existing waterproofing membranes are inspected.";

  return {
    isIllustrative: true,
    suggestedKw,
    suggestedKwRange,
    approxRoofSqFt,
    recommendedSystem,
    headlineReason,
    batteryGuidance,
    roofGuidance,
    assumptionsNote:
      "Illustrative Goa planning estimate (~100 sq ft shadow-free roof per kWp). Verified during on-site survey against your GED bill and sanctioned load.",
  };
}

export type HospitalityScale = "small_10_20" | "medium_20_45" | "large_45_plus";
export type DaytimeLoadDriver = "hvac_cooling" | "pool_kitchen" | "laundry_cold";
export type BackupType = "dg_set" | "inverter" | "grid_only";

export interface CommercialSizingInput {
  propertyScale: HospitalityScale;
  daytimeLoadDriver: DaytimeLoadDriver;
  backupPower: BackupType;
}

export interface CommercialSizingOutput {
  isIllustrative: true;
  suggestedKwRange: string;
  approxRoofSqFtRange: string;
  primaryMatchNote: string;
  integrationNote: string;
  assumptionsNote: string;
}

/**
 * Illustrative sizing explorer for Goa boutique hotels, resorts, and hospitality operations.
 */
export function calculateCommercialEstimate(
  input: CommercialSizingInput
): CommercialSizingOutput {
  const scaleMap: Record<
    HospitalityScale,
    { kw: string; sqft: string }
  > = {
    small_10_20: { kw: "10–20 kWp", sqft: "1,000–2,000 sq ft" },
    medium_20_45: { kw: "20–45 kWp", sqft: "2,000–4,500 sq ft" },
    large_45_plus: { kw: "50–100+ kWp", sqft: "5,000+ sq ft" },
  };

  const loadNoteMap: Record<DaytimeLoadDriver, string> = {
    hvac_cooling:
      "Peak solar generation (9:30 AM–4:00 PM) overlaps directly with midday guest-room and lobby cooling loads, maximizing self-consumption.",
    pool_kitchen:
      "Pool filtration pumps and daytime prep kitchens run steadily during peak sun hours, letting solar offset high commercial tariff units immediately.",
    laundry_cold:
      "Commercial laundry cycles and walk-in cold rooms create predictable daytime baseloads that absorb solar generation efficiently.",
  };

  const backupMap: Record<BackupType, string> = {
    dg_set:
      "Requires a PV–DG synchronization / reverse-power controller so solar throttles safely when the diesel generator runs during grid outages.",
    inverter:
      "Can integrate with dedicated critical-circuit backup for reception, lighting, and POS systems while grid-tying main HVAC feeders.",
    grid_only:
      "Straightforward 3-phase grid-tied interconnection with GED net/gross metering evaluation based on transformer and sanctioned load limits.",
  };

  const chosen = scaleMap[input.propertyScale];

  return {
    isIllustrative: true,
    suggestedKwRange: chosen.kw,
    approxRoofSqFtRange: chosen.sqft,
    primaryMatchNote: loadNoteMap[input.daytimeLoadDriver],
    integrationNote: backupMap[input.backupPower],
    assumptionsNote:
      "Illustrative hospitality planning range only. Final kWp depends on 3-phase sanctioned load, transformer capacity, and roof structural audit.",
  };
}
