import { describe, expect, it } from "vitest";
import { RULES } from "../src/lib/rules";

describe("RULES (2024, married filing jointly)", () => {
  it("matches the exercise specification", () => {
    expect(RULES.taxYear).toBe(2024);
    expect(RULES.standardDeduction).toBe(29_200);
    expect(RULES.saltCap).toBe(10_000);
    expect(RULES.medicalFloorRate).toBe(0.075);
  });

  it("stores the medical floor as a fraction, not a percentage", () => {
    expect(RULES.medicalFloorRate).toBeGreaterThan(0);
    expect(RULES.medicalFloorRate).toBeLessThan(1);
  });
});
