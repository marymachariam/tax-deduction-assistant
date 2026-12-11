export type FieldName =
  | "agi"
  | "mortgageInterest"
  | "propertyTaxes"
  | "stateIncomeTaxes"
  | "charity"
  | "medical";

export type RawInputs = Record<FieldName, string>;

export type ValidInputs = Record<FieldName, number>;

export type FieldError = {
  field: FieldName;
  message: string;
};

export type BreakdownLine = {
  label: string;
  entered: number;
  counted: number;
};

export type CalculationResult = {
  breakdown: BreakdownLine[];
  medicalFloor: number;
  itemizedTotal: number;
  standardDeduction: number;
  recommendation: "standard" | "itemized";
  difference: number;
};

export type Explanation = {
  headline: string;
  details: string[];
  notes: string[];
  disclaimer: string;
};
