import { describe, expect, it } from "vitest";
import { calculate } from "../src/lib/calculate";
import type { ValidInputs } from "../src/lib/types";

const ZERO: ValidInputs = {
  agi: 0,
  mortgageInterest: 0,
  propertyTaxes: 0,
  stateIncomeTaxes: 0,
  charity: 0,
  medical: 0,
};

function inputs(overrides: Partial<ValidInputs>): ValidInputs {
  return { ...ZERO, ...overrides };
}

describe("calculate: worked examples", () => {
  it("handles the exercise sample", () => {
    const result = calculate({
      agi: 95_000,
      mortgageInterest: 9_500,
      propertyTaxes: 5_200,
      stateIncomeTaxes: 4_800,
      charity: 3_200,
      medical: 8_000,
    });

    expect(result).toEqual({
      breakdown: [
        { label: "Mortgage interest", entered: 9_500, counted: 9_500 },
        { label: "State and local taxes", entered: 10_000, counted: 10_000 },
        { label: "Charitable donations", entered: 3_200, counted: 3_200 },
        { label: "Medical expenses", entered: 8_000, counted: 875 },
      ],
      medicalFloor: 7_125,
      itemizedTotal: 23_575,
      standardDeduction: 29_200,
      recommendation: "standard",
      difference: 5_625,
    });
  });

  it("recommends itemizing when it is higher (study-guide example)", () => {
    const result = calculate({
      agi: 120_000,
      mortgageInterest: 18_000,
      propertyTaxes: 9_000,
      stateIncomeTaxes: 6_000,
      charity: 4_000,
      medical: 15_000,
    });

    expect(result.itemizedTotal).toBe(38_000);
    expect(result.recommendation).toBe("itemized");
    expect(result.difference).toBe(8_800);
  });

  it("handles a capped SALT total with a medical amount above the floor", () => {
    const result = calculate({
      agi: 80_000,
      mortgageInterest: 6_000,
      propertyTaxes: 7_000,
      stateIncomeTaxes: 4_500,
      charity: 1_000,
      medical: 9_000,
    });

    expect(result.itemizedTotal).toBe(20_000);
    expect(result.recommendation).toBe("standard");
    expect(result.difference).toBe(9_200);
  });
});

describe("calculate: the SALT cap", () => {
  it("limits combined state and property taxes to $10,000", () => {
    const result = calculate(
      inputs({ propertyTaxes: 8_000, stateIncomeTaxes: 5_000 }),
    );

    expect(result.breakdown[1]).toEqual({
      label: "State and local taxes",
      entered: 13_000,
      counted: 10_000,
    });
  });

  it("counts the full amount when under the cap", () => {
    const result = calculate(
      inputs({ propertyTaxes: 3_000, stateIncomeTaxes: 2_000 }),
    );

    expect(result.breakdown[1].counted).toBe(5_000);
  });
});

describe("calculate: the medical floor", () => {
  it("counts nothing when medical costs are below the floor", () => {
    const result = calculate(inputs({ agi: 100_000, medical: 5_000 }));

    expect(result.medicalFloor).toBe(7_500);
    expect(result.breakdown[3].counted).toBe(0);
  });

  it("counts nothing when medical costs equal the floor", () => {
    const result = calculate(inputs({ agi: 100_000, medical: 7_500 }));

    expect(result.breakdown[3].counted).toBe(0);
  });

  it("counts only the part above the floor", () => {
    const result = calculate(inputs({ agi: 100_000, medical: 7_500.01 }));

    expect(result.breakdown[3].counted).toBe(0.01);
  });
});

describe("calculate: the recommendation", () => {
  it("recommends the standard deduction on an exact tie", () => {
    const result = calculate(
      inputs({
        mortgageInterest: 19_200,
        propertyTaxes: 6_000,
        stateIncomeTaxes: 4_000,
      }),
    );

    expect(result.itemizedTotal).toBe(29_200);
    expect(result.recommendation).toBe("standard");
    expect(result.difference).toBe(0);
  });

  it("recommends itemizing when it wins by one cent", () => {
    const result = calculate(
      inputs({
        mortgageInterest: 19_200.01,
        propertyTaxes: 6_000,
        stateIncomeTaxes: 4_000,
      }),
    );

    expect(result.recommendation).toBe("itemized");
    expect(result.difference).toBe(0.01);
  });

  it("recommends the standard deduction when every input is zero", () => {
    const result = calculate(ZERO);

    expect(result.itemizedTotal).toBe(0);
    expect(result.recommendation).toBe("standard");
    expect(result.difference).toBe(29_200);
  });
});

describe("calculate: money handling", () => {
  it("adds cents exactly", () => {
    // 0.1 + 0.2 is 0.30000000000000004 in plain JavaScript.
    const result = calculate(inputs({ mortgageInterest: 0.1, charity: 0.2 }));

    expect(result.itemizedTotal).toBe(0.3);
  });

  it("rounds a half-cent medical floor to the nearest cent", () => {
    // 7.5% of $95,001 is $7,125.075.
    const result = calculate(inputs({ agi: 95_001 }));

    expect(result.medicalFloor).toBe(7_125.08);
  });
});
