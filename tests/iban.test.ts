import { describe, expect, it } from "vitest";
import { isUaeIban, validateUaeIban } from "../src/index.js";

// The example UAE IBAN published in the IBAN registry.
const EXAMPLE = "AE070331234567890123456";

describe("UAE IBAN", () => {
  it("accepts the registry example in any spacing or case", () => {
    const result = validateUaeIban("ae07 0331 2345 6789 0123 456");
    expect(result).toEqual({
      valid: true,
      iban: EXAMPLE,
      formatted: "AE07 0331 2345 6789 0123 456",
      bankCode: "033",
      accountNumber: "1234567890123456",
    });
    expect(isUaeIban(EXAMPLE)).toBe(true);
  });

  it("rejects changed digits and swapped neighbours", () => {
    expect(validateUaeIban("AE070331234567890123457")).toEqual({ valid: false, reason: "check digits do not match" });
    expect(isUaeIban("AE070331234567890123465")).toBe(false);
    expect(isUaeIban("AE080331234567890123456")).toBe(false);
  });

  it("rejects other countries, wrong length and letters in the body", () => {
    expect(validateUaeIban("GB82WEST12345698765432")).toEqual({ valid: false, reason: "must start with AE" });
    expect(validateUaeIban("AE07033123456789012345")).toEqual({ valid: false, reason: "must have 23 characters" });
    expect(validateUaeIban("AE0703312345678901234X6")).toEqual({ valid: false, reason: "must be AE followed by 21 digits" });
  });
});
