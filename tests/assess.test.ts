import { describe, expect, it } from "vitest";
import { assess } from "../src/lib/assess";
import type { Assessment } from "../src/lib/assess";
import type { RawInputs } from "../src/lib/types";

const SAMPLE: RawInputs = {
  agi: "95000",
  mortgageInterest: "9500",
  propertyTaxes: "5200",
  stateIncomeTaxes: "4800",
  charity: "3200",
  medical: "8000",
};

function expectOk(assessment: Assessment) {
  if (!assessment.ok) {
    throw new Error("Expected a successful assessment");
  }
  return assessment;
}

describe("assess: valid input", () => {
  it("turns the exercise sample into a recommendation", () => {
    const { result, explanation } = expectOk(assess(SAMPLE));

    expect(result.itemizedTotal).toBe(23_575);
    expect(result.recommendation).toBe("standard");
    expect(result.difference).toBe(5_625);
    expect(explanation.headline).toBe(
      "Take the standard deduction. It is $5,625 more than itemizing.",
    );
  });

  it("accepts amounts typed the way people type them", () => {
    const { result } = expectOk(
      assess({ ...SAMPLE, agi: "$95,000", mortgageInterest: " 9,500.00 " }),
    );

    expect(result.itemizedTotal).toBe(23_575);
  });

  it("recommends itemizing when it is higher", () => {
    const { result, explanation } = expectOk(
      assess({
        agi: "120000",
        mortgageInterest: "18000",
        propertyTaxes: "9000",
        stateIncomeTaxes: "6000",
        charity: "4000",
        medical: "15000",
      }),
    );

    expect(result.recommendation).toBe("itemized");
    expect(explanation.headline).toBe(
      "Itemize your deductions. They are $8,800 more than the standard deduction.",
    );
  });

  it("counts a blank expense as $0 and tells the user", () => {
    const { result, explanation } = expectOk(
      assess({ ...SAMPLE, charity: "" }),
    );

    expect(result.breakdown[2].counted).toBe(0);
    expect(explanation.notes).toEqual([
      "Charitable donations was left blank, so it counts as $0.",
    ]);
  });
});

describe("assess: invalid input", () => {
  it("returns the errors and no result", () => {
    const assessment = assess({ ...SAMPLE, agi: "", medical: "abc" });

    expect(assessment).toEqual({
      ok: false,
      errors: [
        { field: "agi", message: "Adjusted gross income is required." },
        {
          field: "medical",
          message: "Medical expenses must be a number, like 5000 or 5,000.50.",
        },
      ],
    });
    expect("result" in assessment).toBe(false);
    expect("explanation" in assessment).toBe(false);
  });

  it("refuses to recommend anything when a value is negative", () => {
    expect(assess({ ...SAMPLE, charity: "-5" }).ok).toBe(false);
  });
});
