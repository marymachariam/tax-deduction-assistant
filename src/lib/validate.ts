import type { FieldError, FieldName, RawInputs, ValidInputs } from "./types";

/** Largest amount accepted in any field. Guards against typos like an extra zero. */
export const MAX_AMOUNT = 100_000_000;

type InvalidReason = "not-a-number" | "negative" | "too-large";

export type ParseResult =
  | { status: "ok"; value: number }
  | { status: "blank" }
  | { status: "invalid"; reason: InvalidReason };

export type ValidationResult =
  | { ok: true; inputs: ValidInputs; notes: string[] }
  | { ok: false; errors: FieldError[] };

const AMOUNT_PATTERN = /^-?\d+(\.\d{1,2})?$/;

const FIELDS: readonly {
  name: FieldName;
  label: string;
  required: boolean;
}[] = [
  { name: "agi", label: "Adjusted gross income", required: true },
  { name: "mortgageInterest", label: "Mortgage interest", required: false },
  { name: "propertyTaxes", label: "Property taxes", required: false },
  { name: "stateIncomeTaxes", label: "State income taxes", required: false },
  { name: "charity", label: "Charitable donations", required: false },
  { name: "medical", label: "Medical expenses", required: false },
];

export function parseAmount(raw: string): ParseResult {
  if (raw.trim() === "") {
    return { status: "blank" };
  }

  const cleaned = raw.trim().replace(/[$,]/g, "");

  if (!AMOUNT_PATTERN.test(cleaned)) {
    return { status: "invalid", reason: "not-a-number" };
  }

  if (cleaned.startsWith("-")) {
    return { status: "invalid", reason: "negative" };
  }

  const value = Number(cleaned);

  if (value > MAX_AMOUNT) {
    return { status: "invalid", reason: "too-large" };
  }

  return { status: "ok", value };
}

function describeProblem(label: string, reason: InvalidReason): string {
  switch (reason) {
    case "not-a-number":
      return `${label} must be a number, like 5000 or 5,000.50.`;
    case "negative":
      return `${label} can't be negative.`;
    case "too-large":
      return `${label} can't be more than $${MAX_AMOUNT.toLocaleString("en-US")}.`;
  }
}

export function validateInputs(raw: RawInputs): ValidationResult {
  const errors: FieldError[] = [];
  const notes: string[] = [];
  const values: Partial<ValidInputs> = {};

  for (const { name, label, required } of FIELDS) {
    const result = parseAmount(raw[name]);

    if (result.status === "ok") {
      values[name] = result.value;
    } else if (result.status === "blank") {
      if (required) {
        errors.push({ field: name, message: `${label} is required.` });
      } else {
        values[name] = 0;
        notes.push(`${label} was left blank, so it counts as $0.`);
      }
    } else {
      errors.push({
        field: name,
        message: describeProblem(label, result.reason),
      });
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, inputs: values as ValidInputs, notes };
}
