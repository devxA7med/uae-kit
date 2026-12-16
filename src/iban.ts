import type { Result } from "./internal.js";

export interface UaeIbanParts {
  /** The IBAN in upper case with no spaces (23 characters). */
  iban: string;
  /** Grouped in fours for display: AE07 0331 2345 6789 0123 456. */
  formatted: string;
  /** Three-digit bank code. */
  bankCode: string;
  /** Sixteen-digit account number. */
  accountNumber: string;
}

function mod97(numeric: string): number {
  let remainder = 0;
  for (let i = 0; i < numeric.length; i++) {
    remainder = (remainder * 10 + (numeric.charCodeAt(i) - 48)) % 97;
  }
  return remainder;
}

/**
 * Validate a UAE IBAN: `AE`, two check digits, a three-digit bank code and a
 * sixteen-digit account number (23 characters), with the ISO 13616 mod-97 check.
 * Spaces are ignored and letters are case-insensitive.
 */
export function validateUaeIban(input: string): Result<UaeIbanParts> {
  const iban = input.replace(/\s+/g, "").toUpperCase();
  if (!iban.startsWith("AE")) return { valid: false, reason: "must start with AE" };
  if (iban.length !== 23) return { valid: false, reason: "must have 23 characters" };
  if (!/^AE\d{21}$/.test(iban)) return { valid: false, reason: "must be AE followed by 21 digits" };
  // Move the first four characters to the end and replace letters (A=10 ... Z=35).
  const rearranged = iban.slice(4) + "1014" + iban.slice(2, 4);
  if (mod97(rearranged) !== 1) return { valid: false, reason: "check digits do not match" };
  return {
    valid: true,
    iban,
    formatted: iban.replace(/(.{4})(?=.)/g, "$1 "),
    bankCode: iban.slice(4, 7),
    accountNumber: iban.slice(7),
  };
}

/** True when the input is a valid UAE IBAN. */
export function isUaeIban(input: string): boolean {
  return validateUaeIban(input).valid;
}
