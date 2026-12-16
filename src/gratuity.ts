const MS_PER_DAY = 86_400_000;

export interface GratuityInput {
  /** Last basic monthly wage in AED, excluding allowances. */
  basicMonthlySalary: number;
  /** First day of employment. */
  startDate: Date;
  /** Last day of employment. */
  endDate: Date;
  /** Days of unpaid leave, which do not count towards service. Defaults to 0. */
  unpaidLeaveDays?: number;
}

export interface GratuityResult {
  /** False when service is under one year; the amount is then 0. */
  eligible: boolean;
  /** Days of service counted, after removing unpaid leave. */
  serviceDays: number;
  /** Service in years (serviceDays / 365). */
  serviceYears: number;
  /** Basic wage for one day (monthly / 30). */
  dailyWage: number;
  /** Gratuity in AED, rounded to two decimals. */
  amount: number;
  /** True when the amount was limited to two years' basic wage. */
  capped: boolean;
}

function utcMidnight(d: Date): number {
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * Estimate end-of-service gratuity for a full-time private-sector employee
 * under Article 51 of Federal Decree-Law No. 33 of 2021:
 *
 * - no gratuity before one full year of service
 * - 21 days' basic wage for each of the first five years
 * - 30 days' basic wage for each year after that
 * - part years are paid pro rata
 * - the total cannot exceed two years' basic wage
 *
 * This is an estimate for planning. Free zones with their own regulations
 * (such as DIFC and ADGM), part-time contracts and individual contract terms
 * can change the result. It is not legal advice.
 */
export function calculateGratuity(input: GratuityInput): GratuityResult {
  const { basicMonthlySalary, startDate, endDate } = input;
  const unpaid = input.unpaidLeaveDays ?? 0;
  if (!Number.isFinite(basicMonthlySalary) || basicMonthlySalary < 0) throw new RangeError("basicMonthlySalary must be zero or more");
  if (!Number.isFinite(unpaid) || unpaid < 0) throw new RangeError("unpaidLeaveDays must be zero or more");
  const span = Math.round((utcMidnight(endDate) - utcMidnight(startDate)) / MS_PER_DAY) + 1;
  if (!Number.isFinite(span) || span < 1) throw new RangeError("endDate must not be before startDate");

  const serviceDays = Math.max(0, span - unpaid);
  const serviceYears = serviceDays / 365;
  const dailyWage = basicMonthlySalary / 30;

  if (serviceYears < 1) {
    return { eligible: false, serviceDays, serviceYears, dailyWage, amount: 0, capped: false };
  }

  const firstFive = Math.min(serviceYears, 5);
  const beyondFive = Math.max(serviceYears - 5, 0);
  const uncapped = dailyWage * (firstFive * 21 + beyondFive * 30);
  const cap = basicMonthlySalary * 24;
  const capped = uncapped > cap;
  const amount = Math.round(Math.min(uncapped, cap) * 100) / 100;
  return { eligible: true, serviceDays, serviceYears, dailyWage, amount, capped };
}
