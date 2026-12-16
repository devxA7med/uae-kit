import { describe, expect, it } from "vitest";
import { isTrn, isUaeMobile, validateTrn, validateUaeMobile } from "../src/index.js";

describe("TRN", () => {
  it("accepts 15 digits starting with 100 and formats them", () => {
    expect(validateTrn("100 1234 5678 9003")).toEqual({ valid: true, digits: "100123456789003", formatted: "100-1234-5678-9003" });
    expect(isTrn("100-1234-5678-9003")).toBe(true);
  });
  it("rejects other prefixes, lengths and characters", () => {
    expect(validateTrn("200123456789003")).toEqual({ valid: false, reason: "must start with 100" });
    expect(validateTrn("10012345678900")).toEqual({ valid: false, reason: "must have 15 digits" });
    expect(isTrn("TRN100123456789003")).toBe(false);
  });
});

describe("UAE mobile", () => {
  it.each(["0501234567", "501234567", "+971501234567", "00971 50 123 4567", "971-50-123-4567", "(050) 123.4567"])(
    "normalises %s",
    (input) => {
      expect(validateUaeMobile(input)).toEqual({ valid: true, e164: "+971501234567", national: "050 123 4567", prefix: "50" });
    },
  );
  it("rejects landlines, short numbers and other countries", () => {
    // A Dubai landline (04 XXX XXXX) is one digit shorter than a mobile.
    expect(validateUaeMobile("043001234")).toEqual({ valid: false, reason: "must have 9 digits after the country code" });
    expect(validateUaeMobile("0401234567")).toEqual({ valid: false, reason: "40 is not a UAE mobile prefix" });
    expect(validateUaeMobile("050123456")).toEqual({ valid: false, reason: "must have 9 digits after the country code" });
    expect(isUaeMobile("+447911123456")).toBe(false);
    expect(isUaeMobile("call 0501234567")).toBe(false);
  });
  it("lets the caller supply the accepted prefixes", () => {
    expect(isUaeMobile("0591234567")).toBe(false);
    expect(isUaeMobile("0591234567", { prefixes: ["59"] })).toBe(true);
  });
});
