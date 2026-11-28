import { describe, expect, it } from "vitest";
import { flatRateMonthly, loanSummary, monthlyPayment } from "@/lib/loan";

describe("loan maths", () => {
  it("matches the standard amortisation formula", () => {
    // 100,000 at 6% for 60 months = 1,933.28
    expect(monthlyPayment(100000, 6, 60)).toBeCloseTo(1933.28, 1);
  });
  it("handles a zero rate", () => {
    expect(monthlyPayment(60000, 0, 60)).toBe(1000);
  });
  it("flat rate charges interest on the full amount", () => {
    // 100,000 at 3% flat for 5 years: interest 15,000, total 115,000 / 60
    expect(flatRateMonthly(100000, 3, 60)).toBeCloseTo(1916.67, 1);
  });
  it("summarises down payment and totals", () => {
    const s = loanSummary(100000, 20, 3, 5, "flat");
    expect(s.down).toBe(20000);
    expect(s.principal).toBe(80000);
    expect(Math.round(s.totalInterest)).toBe(12000);
  });
});
