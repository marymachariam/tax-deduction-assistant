import { calculate } from "./calculate";
import { explain } from "./explain";
import type {
  CalculationResult,
  Explanation,
  FieldError,
  RawInputs,
} from "./types";
import { validateInputs } from "./validate";

export type Assessment =
  | { ok: true; result: CalculationResult; explanation: Explanation }
  | { ok: false; errors: FieldError[] };

export function assess(raw: RawInputs): Assessment {
  const validation = validateInputs(raw);

  if (!validation.ok) {
    return { ok: false, errors: validation.errors };
  }

  const result = calculate(validation.inputs);

  return {
    ok: true,
    result,
    explanation: explain(result, validation.notes),
  };
}
