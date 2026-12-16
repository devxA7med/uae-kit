import type { Result } from "./internal.js";

export interface UaeMobileParts {
  /** E.164 form: +9715XXXXXXXX. */
  e164: string;
  /** National form: 05X XXX XXXX. */
  national: string;
  /** The two-digit mobile prefix, for example "50" or "55". */
  prefix: string;
}

export interface MobileOptions {
  /**
   * Mobile prefixes to accept. Defaults to the prefixes in use by UAE
   * operators at the time of writing. Pass your own list if a new range
   * is opened before this package is updated.
   */
  prefixes?: readonly string[];
}

/** Mobile prefixes assigned to UAE operators. */
export const UAE_MOBILE_PREFIXES: readonly string[] = ["50", "52", "54", "55", "56", "58"];

/**
 * Validate and normalise a UAE mobile number. Accepts the common ways people
 * type one: `0501234567`, `501234567`, `+971501234567`, `00971 50 123 4567`,
 * `971-50-123-4567`.
 */
export function validateUaeMobile(input: string, options: MobileOptions = {}): Result<UaeMobileParts> {
  if (/[^\d\s()+.-]/.test(input)) return { valid: false, reason: "contains unexpected characters" };
  let d = input.replace(/\D/g, "");
  if (d.startsWith("00971")) d = d.slice(5);
  else if (d.startsWith("971")) d = d.slice(3);
  else if (d.startsWith("0")) d = d.slice(1);
  if (d.length !== 9) return { valid: false, reason: "must have 9 digits after the country code" };
  const prefix = d.slice(0, 2);
  const allowed = options.prefixes ?? UAE_MOBILE_PREFIXES;
  if (!allowed.includes(prefix)) return { valid: false, reason: `${prefix} is not a UAE mobile prefix` };
  return {
    valid: true,
    e164: `+971${d}`,
    national: `0${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`,
    prefix,
  };
}

/** True when the input is a UAE mobile number. */
export function isUaeMobile(input: string, options?: MobileOptions): boolean {
  return validateUaeMobile(input, options).valid;
}
