import { describe, expect, it } from "vitest";
import { formatEmiratesId, isEmiratesId, validateEmiratesId } from "../src/index.js";
import { luhnCheckDigit } from "../src/internal.js";

const make = (first14: string) => first14 + luhnCheckDigit(first14);
const NOW = new Date("2026-06-01T00:00:00Z");

describe("Emirates ID", () => {
  it("matches a known Luhn vector", () => {
    // 7992739871 has check digit 3 (the textbook Luhn example).
    expect(luhnCheckDigit("7992739871")).toBe(3);
  });

  it("accepts a well-formed ID with or without dashes", () => {
    const id = make("78419901234567");
    const result = validateEmiratesId(id, NOW);
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.birthYear).toBe(1990);
      expect(result.formatted).toBe(`784-1990-1234567-${id[14]}`);
      expect(validateEmiratesId(result.formatted, NOW).valid).toBe(true);
    }
    expect(isEmiratesId(` ${id.slice(0, 3)} ${id.slice(3)} `, NOW)).toBe(true);
  });

  it("rejects a wrong check digit", () => {
    const id = make("78419901234567");
    const wrong = id.slice(0, 14) + ((Number(id[14]) + 1) % 10);
    expect(validateEmiratesId(wrong, NOW)).toEqual({ valid: false, reason: "check digit does not match" });
  });

  it("rejects a single mistyped digit", () => {
    const id = make("78420011234567");
    for (let i = 3; i < 14; i++) {
      const typo = id.slice(0, i) + ((Number(id[i]) + 1) % 10) + id.slice(i + 1);
      expect(isEmiratesId(typo, NOW), `position ${i}`).toBe(false);
    }
  });

  it("rejects wrong length, country code, year and stray characters", () => {
    expect(validateEmiratesId("784-1990-123456-1", NOW)).toEqual({ valid: false, reason: "must have 15 digits" });
    expect(validateEmiratesId(make("78519901234567"), NOW)).toEqual({ valid: false, reason: "must start with 784" });
    expect(validateEmiratesId(make("78420301234567"), NOW)).toEqual({ valid: false, reason: "birth year is out of range" });
    expect(validateEmiratesId(make("78418501234567"), NOW)).toEqual({ valid: false, reason: "birth year is out of range" });
    expect(validateEmiratesId("784-1990-12345A7-1", NOW).valid).toBe(false);
  });

  it("formats and refuses to format the wrong length", () => {
    expect(formatEmiratesId("784199012345671")).toBe("784-1990-1234567-1");
    expect(() => formatEmiratesId("1234")).toThrow(RangeError);
  });
});
