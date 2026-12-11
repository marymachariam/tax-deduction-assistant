import { describe, expect, it } from "vitest";
import { parseAmount, validateInputs } from "../src/lib/validate";
import type { RawInputs } from "../src/lib/types";

describe("parseAmount", () => {
  it.each([
    ["5000", 5000],
    ["0", 0],
    ["5000.5", 5000.5],
    ["5000.50", 5000.5],
    ["5,000", 5000],
    ["$5,000", 5000],
    ["  5000  ", 5000],
    ["100000000", 100_000_000],
  ])("accepts %j as %d", (raw, expected) => {
    expect(parseAmount(raw)).toEqual({ status: "ok", value: expected });
  });

  it.each(["", "   "])("treats %j as blank", (raw) => {
    expect(parseAmount(raw)).toEqual({ status: "blank" });
  });

  it.each([
    "abc",
    "12abc",
    "1e5",
    "Infinity",
    "NaN",
    "5.",
    "1.2.3",
    "5.123",
    "$",
  ])("rejects %j as not a number", (raw) => {
    expect(parseAmount(raw)).toEqual({
      status: "invalid",
      reason: "not-a-number",
    });
  });

  it.each(["-1", "-0.5", "-$5", "$-5"])("rejects %j as negative", (raw) => {
    expect(parseAmount(raw)).toEqual({ status: "invalid", reason: "negative" });
  });

  it.each(["100000000.01", "999999999"])("rejects %j as too large", (raw) => {
    expect(parseAmount(raw)).toEqual({
      status: "invalid",
      reason: "too-large",
    });
  });
});

const SAMPLE: RawInputs = {
  agi: "95000",
  mortgageInterest: "9500",
  propertyTaxes: "5200",
  stateIncomeTaxes: "4800",
  charity: "3200",
  medical: "8000",
};

const SAMPLE_NUMBERS = {
  agi: 95_000,
  mortgageInterest: 9_500,
  propertyTaxes: 5_200,
  stateIncomeTaxes: 4_800,
  charity: 3_200,
  medical: 8_000,
};

describe("validateInputs", () => {
  it("accepts the exercise sample", () => {
    expect(validateInputs(SAMPLE)).toEqual({
      ok: true,
      inputs: SAMPLE_NUMBERS,
      notes: [],
    });
  });

  it("counts a blank expense as $0 and says so", () => {
    expect(validateInputs({ ...SAMPLE, mortgageInterest: "" })).toEqual({
      ok: true,
      inputs: { ...SAMPLE_NUMBERS, mortgageInterest: 0 },
      notes: ["Mortgage interest was left blank, so it counts as $0."],
    });
  });

  it("requires adjusted gross income", () => {
    expect(validateInputs({ ...SAMPLE, agi: "" })).toEqual({
      ok: false,
      errors: [{ field: "agi", message: "Adjusted gross income is required." }],
    });
  });

  it("allows an adjusted gross income of zero", () => {
    expect(validateInputs({ ...SAMPLE, agi: "0" }).ok).toBe(true);
  });

  it("names the field when a value is negative", () => {
    expect(validateInputs({ ...SAMPLE, charity: "-5" })).toEqual({
      ok: false,
      errors: [
        {
          field: "charity",
          message: "Charitable donations can't be negative.",
        },
      ],
    });
  });

  it("explains when a value is not a number", () => {
    expect(validateInputs({ ...SAMPLE, medical: "abc" })).toEqual({
      ok: false,
      errors: [
        {
          field: "medical",
          message: "Medical expenses must be a number, like 5000 or 5,000.50.",
        },
      ],
    });
  });

  it("explains when a value is too large", () => {
    expect(validateInputs({ ...SAMPLE, propertyTaxes: "999999999" })).toEqual({
      ok: false,
      errors: [
        {
          field: "propertyTaxes",
          message: "Property taxes can't be more than $100,000,000.",
        },
      ],
    });
  });

  it("reports every problem at once, in form order", () => {
    const result = validateInputs({
      ...SAMPLE,
      agi: "",
      mortgageInterest: "abc",
      charity: "-1",
    });

    expect(result).toEqual({
      ok: false,
      errors: [
        { field: "agi", message: "Adjusted gross income is required." },
        {
          field: "mortgageInterest",
          message: "Mortgage interest must be a number, like 5000 or 5,000.50.",
        },
        {
          field: "charity",
          message: "Charitable donations can't be negative.",
        },
      ],
    });
  });
});
