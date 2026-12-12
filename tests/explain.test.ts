import { describe, expect, it } from "vitest";
import { calculate } from "../src/lib/calculate";
import { explain } from "../src/lib/explain";
import type { ValidInputs } from "../src/lib/types";

const ZERO: ValidInputs = {
  agi: 0,
  mortgageInterest: 0,
  propertyTaxes: 0,
  stateIncomeTaxes: 0,
  charity: 0,
  medical: 0,
};

/** Builds inputs from zeros, so each test shows only what matters to it. */
function inputs(overrides: Partial<ValidInputs>): ValidInputs {
  return { ...ZERO, ...overrides };
}

describe("explain: the exercise sample", () => {
  it("explains why the standard deduction wins", () => {
    const result = calculate({
      agi: 95_000,
      mortgageInterest: 9_500,
      propertyTaxes: 5_200,
      stateIncomeTaxes: 4_800,
      charity: 3_200,
      medical: 8_000,
    });

    expect(explain(result, [])).toEqual({
      headline:
        "Take the standard deduction. It is $5,625 more than itemizing.",
      details: [
        "Mortgage interest: $9,500 counted.",
        "State and local taxes: $10,000 counted.",
        "Charitable donations: $3,200 counted.",
        "Medical expenses: $8,000 paid, minus the 7.5% floor of $7,125, so $875 counted.",
        "Itemized total: $23,575. Standard deduction: $29,200.",
      ],
      notes: [],
      disclaimer:
        "Educational tool using the 2024 married filing jointly rules; not tax advice.",
    });
  });
});

describe("explain: the headline", () => {
  it("recommends itemizing when it is higher", () => {
    const result = calculate({
      agi: 120_000,
      mortgageInterest: 18_000,
      propertyTaxes: 9_000,
      stateIncomeTaxes: 6_000,
      charity: 4_000,
      medical: 15_000,
    });

    expect(explain(result, []).headline).toBe(
      "Itemize your deductions. They are $8,800 more than the standard deduction.",
    );
  });

  it("explains a tie in favour of the standard deduction", () => {
    const result = calculate(
      inputs({
        mortgageInterest: 19_200,
        propertyTaxes: 6_000,
        stateIncomeTaxes: 4_000,
      }),
    );

    expect(explain(result, []).headline).toBe(
      "Take the standard deduction. Both give $29,200, and the standard deduction needs no receipts.",
    );
  });

  it("shows cents when the margin has cents", () => {
    const result = calculate(
      inputs({
        mortgageInterest: 19_200.01,
        propertyTaxes: 6_000,
        stateIncomeTaxes: 4_000,
      }),
    );

    expect(explain(result, []).headline).toBe(
      "Itemize your deductions. They are $0.01 more than the standard deduction.",
    );
  });
});

describe("explain: the detail lines", () => {
  it("says so when the SALT cap cuts the amount", () => {
    const result = calculate(
      inputs({ propertyTaxes: 8_000, stateIncomeTaxes: 5_000 }),
    );

    expect(explain(result, []).details[1]).toBe(
      "State and local taxes: $13,000 paid, limited to $10,000 by the cap.",
    );
  });

  it("shows $0 counted when medical costs are below the floor", () => {
    const result = calculate(inputs({ agi: 100_000, medical: 5_000 }));

    expect(explain(result, []).details[3]).toBe(
      "Medical expenses: $5,000 paid, minus the 7.5% floor of $7,500, so $0 counted.",
    );
  });

  it("shows cents when an amount has cents", () => {
    const result = calculate(inputs({ mortgageInterest: 1_234.5 }));

    expect(explain(result, []).details[0]).toBe(
      "Mortgage interest: $1,234.50 counted.",
    );
  });
});

describe("explain: the notes", () => {
  it("passes the validation notes through unchanged", () => {
    const notes = ["Mortgage interest was left blank, so it counts as $0."];

    expect(explain(calculate(ZERO), notes).notes).toEqual(notes);
  });
});
