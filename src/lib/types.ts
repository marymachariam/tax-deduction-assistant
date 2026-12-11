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
