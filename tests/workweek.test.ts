import { describe, expect, it } from "vitest";
import { addUaeWorkingDays, isUaeWeekend, uaeDayOfWeek } from "../src/index.js";

// Noon in the UAE on the given date.
const uae = (s: string) => new Date(`${s}T12:00:00+04:00`);

describe("working week", () => {
  it("uses Saturday and Sunday from 2022", () => {
    expect(isUaeWeekend(uae("2026-12-18"))).toBe(false); // Friday
    expect(isUaeWeekend(uae("2026-12-19"))).toBe(true); // Saturday
    expect(isUaeWeekend(uae("2026-12-20"))).toBe(true); // Sunday
    expect(isUaeWeekend(uae("2026-12-21"))).toBe(false); // Monday
  });

  it("uses Friday and Saturday before 2022", () => {
    expect(isUaeWeekend(uae("2021-12-24"))).toBe(true); // Friday
    expect(isUaeWeekend(uae("2021-12-25"))).toBe(true); // Saturday
    expect(isUaeWeekend(uae("2021-12-26"))).toBe(false); // Sunday
  });

  it("supports Sharjah's Friday to Sunday weekend", () => {
    expect(isUaeWeekend(uae("2026-12-18"), { rule: "sharjah" })).toBe(true);
    expect(isUaeWeekend(uae("2026-12-20"), { rule: "sharjah" })).toBe(true);
    expect(isUaeWeekend(uae("2026-12-17"), { rule: "sharjah" })).toBe(false);
  });

  it("reads the day in UAE time, not the caller's", () => {
    // 21:00 UTC on Friday is already 01:00 Saturday in the UAE.
    const lateFridayUtc = new Date("2026-12-18T21:00:00Z");
    expect(uaeDayOfWeek(lateFridayUtc)).toBe(6);
    expect(isUaeWeekend(lateFridayUtc)).toBe(true);
  });

  it("adds working days across weekends and holidays", () => {
    const thursday = uae("2026-12-17");
    expect(addUaeWorkingDays(thursday, 1).toISOString()).toBe(uae("2026-12-18").toISOString());
    expect(addUaeWorkingDays(thursday, 2).toISOString()).toBe(uae("2026-12-21").toISOString());
    expect(addUaeWorkingDays(thursday, 2, { holidays: [uae("2026-12-21")] }).toISOString()).toBe(uae("2026-12-22").toISOString());
    expect(addUaeWorkingDays(thursday, 1, { rule: "sharjah" }).toISOString()).toBe(uae("2026-12-21").toISOString());
    expect(() => addUaeWorkingDays(thursday, -1)).toThrow(RangeError);
  });
});
