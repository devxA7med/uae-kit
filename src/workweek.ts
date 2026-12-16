export type WeekendRule = "federal" | "sharjah";

export interface WorkweekOptions {
  /**
   * Which weekend applies. "federal" is Saturday and Sunday, the federal
   * government weekend since 1 January 2022 (Friday and Saturday before that).
   * "sharjah" is Friday to Sunday. Defaults to "federal".
   */
  rule?: WeekendRule;
}

const DUBAI_OFFSET_MS = 4 * 60 * 60 * 1000; // UAE is UTC+4 all year
const CHANGEOVER = Date.UTC(2022, 0, 1);

/** Day of week (0 = Sunday) for a moment in time, as seen in the UAE. */
export function uaeDayOfWeek(date: Date): number {
  return new Date(date.getTime() + DUBAI_OFFSET_MS).getUTCDay();
}

/** True when the date falls on a weekend in the UAE. */
export function isUaeWeekend(date: Date, options: WorkweekOptions = {}): boolean {
  const day = uaeDayOfWeek(date);
  if (options.rule === "sharjah" && date.getTime() + DUBAI_OFFSET_MS >= CHANGEOVER) {
    return day === 5 || day === 6 || day === 0;
  }
  if (date.getTime() + DUBAI_OFFSET_MS < CHANGEOVER) return day === 5 || day === 6;
  return day === 6 || day === 0;
}

/**
 * Add a number of working days to a date, skipping weekends. Public holidays
 * are not known to this function; pass them as `holidays` to skip them too.
 */
export function addUaeWorkingDays(
  date: Date,
  days: number,
  options: WorkweekOptions & { holidays?: readonly Date[] } = {},
): Date {
  if (!Number.isInteger(days) || days < 0) throw new RangeError("days must be a non-negative integer");
  const key = (d: Date) => new Date(d.getTime() + DUBAI_OFFSET_MS).toISOString().slice(0, 10);
  const holidays = new Set((options.holidays ?? []).map(key));
  let current = new Date(date.getTime());
  let remaining = days;
  while (remaining > 0) {
    current = new Date(current.getTime() + 86_400_000);
    if (!isUaeWeekend(current, options) && !holidays.has(key(current))) remaining--;
  }
  return current;
}
