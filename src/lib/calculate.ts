import { RULES } from "./rules";
import type { BreakdownLine, CalculationResult, ValidInputs } from "./types";

const toCents = (dollars: number): number => Math.round(dollars * 100);
const toDollars = (cents: number): number => cents / 100;

function line(
  label: string,
  enteredCents: number,
  countedCents: number,
): BreakdownLine {
  return {
    label,
    entered: toDollars(enteredCents),
    counted: toDollars(countedCents),
  };
}

export function calculate(inputs: ValidInputs): CalculationResult {
  const mortgage = toCents(inputs.mortgageInterest);
  const charity = toCents(inputs.charity);

  const taxesEntered =
    toCents(inputs.propertyTaxes) + toCents(inputs.stateIncomeTaxes);
  const taxesCounted = Math.min(taxesEntered, toCents(RULES.saltCap));

  const medicalEntered = toCents(inputs.medical);
  const medicalFloor = Math.round(toCents(inputs.agi) * RULES.medicalFloorRate);
  const medicalCounted = Math.max(0, medicalEntered - medicalFloor);

  const itemized = mortgage + taxesCounted + charity + medicalCounted;
  const standard = toCents(RULES.standardDeduction);

  return {
    breakdown: [
      line("Mortgage interest", mortgage, mortgage),
      line("State and local taxes", taxesEntered, taxesCounted),
      line("Charitable donations", charity, charity),
      line("Medical expenses", medicalEntered, medicalCounted),
    ],
    medicalFloor: toDollars(medicalFloor),
    itemizedTotal: toDollars(itemized),
    standardDeduction: toDollars(standard),
    recommendation: itemized > standard ? "itemized" : "standard",
    difference: toDollars(Math.abs(itemized - standard)),
  };
}
