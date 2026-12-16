import { digitsOnly, type Result } from "./internal.js";

export interface TrnParts {
  /** The 15 digits with no separators. */
  digits: string;
  /** Formatted as 100-XXXX-XXXX-XXXX, the way it appears on tax invoices. */
  formatted: string;
}

/**
 * Validate the format of a UAE Tax Registration Number (VAT TRN):
 * 15 digits beginning with 100. Dashes and spaces are ignored.
 *
 * This is a format check only. To confirm a TRN is registered, use the
 * Federal Tax Authority's TRN verification service.
 */
export function validateTrn(input: string): Result<TrnParts> {
  if (/[^\d\s-]/.test(input)) return { valid: false, reason: "contains characters other than digits, spaces and dashes" };
  const digits = digitsOnly(input);
  if (digits.length !== 15) return { valid: false, reason: "must have 15 digits" };
  if (!digits.startsWith("100")) return { valid: false, reason: "must start with 100" };
  return {
    valid: true,
    digits,
    formatted: `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 11)}-${digits.slice(11)}`,
  };
}

/** True when the input has the format of a UAE TRN. */
export function isTrn(input: string): boolean {
  return validateTrn(input).valid;
}
