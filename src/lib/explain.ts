import { RULES } from "./rules";
import type { CalculationResult, Explanation } from "./types";

/** Whole dollars when there are no cents ($9,500), two decimals otherwise. */
function money(dollars: number): string {
  const hasCents = Math.round(dollars * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(dollars);
}

function percent(rate: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "percent",
    maximumFractionDigits: 2,
  }).format(rate);
}

function headline(result: CalculationResult): string {
  const { recommendation, difference, standardDeduction } = result;

  if (recommendation === "itemized") {
    return `Itemize your deductions. They are ${money(difference)} more than the standard deduction.`;
  }
  if (difference === 0) {
    return `Take the standard deduction. Both give ${money(standardDeduction)}, and the standard deduction needs no receipts.`;
  }
  return `Take the standard deduction. It is ${money(difference)} more than itemizing.`;
}

/** Builds the plain-language reasoning from a calculation result. */
export function explain(
  result: CalculationResult,
  notes: string[],
): Explanation {
  // The breakdown order is fixed by calculate(): see its tests.
  const [mortgage, taxes, charity, medical] = result.breakdown;

  const taxesLine =
    taxes.counted < taxes.entered
      ? `${taxes.label}: ${money(taxes.entered)} paid, limited to ${money(RULES.saltCap)} by the cap.`
      : `${taxes.label}: ${money(taxes.counted)} counted.`;

  return {
    headline: headline(result),
    details: [
      `${mortgage.label}: ${money(mortgage.counted)} counted.`,
      taxesLine,
      `${charity.label}: ${money(charity.counted)} counted.`,
      `${medical.label}: ${money(medical.entered)} paid, minus the ${percent(RULES.medicalFloorRate)} floor of ${money(result.medicalFloor)}, so ${money(medical.counted)} counted.`,
      `Itemized total: ${money(result.itemizedTotal)}. Standard deduction: ${money(result.standardDeduction)}.`,
    ],
    notes,
    disclaimer: `Educational tool using the ${RULES.taxYear} ${RULES.filingStatus.toLowerCase()} rules; not tax advice.`,
  };
}
