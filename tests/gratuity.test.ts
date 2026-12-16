import { describe, expect, it } from "vitest";
import { calculateGratuity } from "../src/index.js";

const d = (s: string) => new Date(`${s}T00:00:00`);

describe("gratuity", () => {
  it("pays nothing under one year", () => {
    const r = calculateGratuity({ basicMonthlySalary: 10_000, startDate: d("2024-01-01"), endDate: d("2024-11-30") });
    expect(r.eligible).toBe(false);
    expect(r.amount).toBe(0);
  });

  it("pays 21 days per year for the first five years", () => {
    // 3 x 365 days exactly.
    const r = calculateGratuity({ basicMonthlySalary: 9_000, startDate: d("2021-01-01"), endDate: d("2023-12-31") });
    expect(r.serviceDays).toBe(1095);
    expect(r.serviceYears).toBe(3);
    expect(r.dailyWage).toBe(300);
    expect(r.amount).toBe(300 * 21 * 3);
    expect(r.capped).toBe(false);
  });

  it("pays 30 days per year beyond five years", () => {
    // 8 x 365 days of service.
    const start = d("2015-01-01");
    const end = new Date(start.getTime());
    end.setDate(end.getDate() + 8 * 365 - 1);
    const r = calculateGratuity({ basicMonthlySalary: 6_000, startDate: start, endDate: end });
    expect(r.serviceYears).toBe(8);
    expect(r.amount).toBe(200 * (5 * 21 + 3 * 30));
  });

  it("pays part years pro rata", () => {
    const start = d("2022-01-01");
    const end = new Date(start.getTime());
    end.setDate(end.getDate() + 365 + 182); // 1.5 years, give or take half a day
    const r = calculateGratuity({ basicMonthlySalary: 3_000, startDate: start, endDate: end });
    expect(r.serviceDays).toBe(548);
    expect(r.amount).toBeCloseTo(100 * 21 * (548 / 365), 2);
  });

  it("removes unpaid leave from service", () => {
    const base = { basicMonthlySalary: 9_000, startDate: d("2021-01-01"), endDate: d("2023-12-31") };
    const r = calculateGratuity({ ...base, unpaidLeaveDays: 365 });
    expect(r.serviceYears).toBe(2);
    expect(r.amount).toBe(300 * 21 * 2);
    expect(calculateGratuity({ ...base, unpaidLeaveDays: 800 }).eligible).toBe(false);
  });

  it("caps the total at two years' basic wage", () => {
    const start = d("1990-01-01");
    const end = new Date(start.getTime());
    end.setDate(end.getDate() + 35 * 365 - 1);
    const r = calculateGratuity({ basicMonthlySalary: 10_000, startDate: start, endDate: end });
    expect(r.capped).toBe(true);
    expect(r.amount).toBe(240_000);
  });

  it("rejects impossible input", () => {
    expect(() => calculateGratuity({ basicMonthlySalary: -1, startDate: d("2020-01-01"), endDate: d("2021-01-01") })).toThrow(RangeError);
    expect(() => calculateGratuity({ basicMonthlySalary: 1, startDate: d("2021-01-01"), endDate: d("2020-01-01") })).toThrow(RangeError);
  });
});
