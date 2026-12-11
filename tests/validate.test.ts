import { describe, expect, it } from "vitest";
import { parseAmount } from "../src/lib/validate";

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
