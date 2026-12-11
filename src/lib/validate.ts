export const MAX_AMOUNT = 100_000_000;

export type ParseResult =
  | { status: "ok"; value: number }
  | { status: "blank" }
  | { status: "invalid"; reason: "not-a-number" | "negative" | "too-large" };

const AMOUNT_PATTERN = /^-?\d+(\.\d{1,2})?$/;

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
