/** Keep only the ASCII digits of a string. */
export function digitsOnly(input: string): string {
  return input.replace(/\D/g, "");
}

/** Luhn check digit for a string of digits (the digit that makes the full number valid). */
export function luhnCheckDigit(payload: string): number {
  let sum = 0;
  let double = true;
  for (let i = payload.length - 1; i >= 0; i--) {
    let d = payload.charCodeAt(i) - 48;
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return (10 - (sum % 10)) % 10;
}

export type Result<T> = ({ valid: true } & T) | { valid: false; reason: string };
