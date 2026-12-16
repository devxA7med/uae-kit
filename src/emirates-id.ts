import { digitsOnly, luhnCheckDigit, type Result } from "./internal.js";

export interface EmiratesIdParts {
  /** The 15 digits with no separators. */
  digits: string;
  /** Formatted as 784-YYYY-NNNNNNN-C. */
  formatted: string;
  /** Year of birth encoded in the ID. */
  birthYear: number;
}

/**
 * Validate an Emirates ID number.
 *
 * Checks the structure (15 digits, country code 784, a plausible birth year)
 * and the Luhn check digit. Dashes and spaces are ignored.
 *
 * This confirms a number is well formed. It cannot tell you whether the ID
 * was actually issued or who it belongs to.
 */
export function validateEmiratesId(input: string, now: Date = new Date()): Result<EmiratesIdParts> {
  if (/[^\d\s-]/.test(input)) return { valid: false, reason: "contains characters other than digits, spaces and dashes" };
  const digits = digitsOnly(input);
  if (digits.length !== 15) return { valid: false, reason: "must have 15 digits" };
  if (!digits.startsWith("784")) return { valid: false, reason: "must start with 784" };
  const birthYear = Number(digits.slice(3, 7));
  if (birthYear < 1900 || birthYear > now.getUTCFullYear()) return { valid: false, reason: "birth year is out of range" };
  if (luhnCheckDigit(digits.slice(0, 14)) !== Number(digits[14])) return { valid: false, reason: "check digit does not match" };
  return { valid: true, digits, formatted: formatEmiratesId(digits), birthYear };
}

/** True when the input is a well-formed Emirates ID. */
export function isEmiratesId(input: string, now?: Date): boolean {
  return validateEmiratesId(input, now).valid;
}

/** Format 15 digits as 784-YYYY-NNNNNNN-C. Throws if the input does not have 15 digits. */
export function formatEmiratesId(input: string): string {
  const d = digitsOnly(input);
  if (d.length !== 15) throw new RangeError("An Emirates ID has 15 digits");
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7, 14)}-${d.slice(14)}`;
}
