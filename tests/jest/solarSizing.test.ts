import {
  calculateCommercialEstimate,
  calculateResidentialEstimate,
} from "@/lib/calculators/solarSizing";

describe("Solar Sizing Calculators (Illustrative Models)", () => {
  it("recommends Grid-Tied when grid outages are rare", () => {
    const out = calculateResidentialEstimate({
      monthlyBillInr: 4000,
      outageFrequency: "rare",
      roofType: "flat_rcc",
    });

    expect(out.isIllustrative).toBe(true);
    expect(out.suggestedKw).toBe(3);
    expect(out.recommendedSystem).toBe("Grid-Tied Solar");
    expect(out.roofGuidance).toContain("Flat RCC");
  });

  it("recommends Hybrid (Solar + Battery) when outages are moderate or frequent", () => {
    const out = calculateResidentialEstimate({
      monthlyBillInr: 6500,
      outageFrequency: "frequent",
      roofType: "sloped_tile",
    });

    expect(out.isIllustrative).toBe(true);
    expect(out.suggestedKw).toBe(5);
    expect(out.recommendedSystem).toBe("Hybrid (Solar + Battery)");
    expect(out.roofGuidance).toContain("Mangalore clay tile");
  });

  it("clamps extreme residential bill values safely without NaN", () => {
    const low = calculateResidentialEstimate({
      monthlyBillInr: 100,
      outageFrequency: "rare",
      roofType: "flat_rcc",
    });
    const high = calculateResidentialEstimate({
      monthlyBillInr: 999999,
      outageFrequency: "moderate",
      roofType: "flat_rcc",
    });

    expect(low.suggestedKw).toBe(2);
    expect(high.suggestedKw).toBe(10);
  });

  it("handles NaN bill input safely without producing NaN output", () => {
    const fallback = calculateResidentialEstimate({
      monthlyBillInr: Number.NaN,
      outageFrequency: "rare",
      roofType: "flat_rcc",
    });

    expect(Number.isFinite(fallback.suggestedKw)).toBe(true);
    expect(fallback.suggestedKw).toBe(2);
  });

  it("produces hospitality commercial sizing with DG synchronization note", () => {
    const out = calculateCommercialEstimate({
      propertyScale: "medium_20_45",
      daytimeLoadDriver: "hvac_cooling",
      backupPower: "dg_set",
    });

    expect(out.isIllustrative).toBe(true);
    expect(out.suggestedKwRange).toBe("20–45 kWp");
    expect(out.integrationNote).toContain("reverse-power");
  });
});
