/** Standard amortised monthly payment. rate is annual percent, months > 0. */
export function monthlyPayment(principal: number, annualRatePct: number, months: number) {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}

/** UAE banks commonly quote a flat rate for car loans: interest on the full amount for the whole term. */
export function flatRateMonthly(principal: number, flatRatePct: number, months: number) {
  if (principal <= 0 || months <= 0) return 0;
  return (principal + principal * (flatRatePct / 100) * (months / 12)) / months;
}

export function loanSummary(price: number, downPct: number, ratePct: number, years: number, method: "reducing" | "flat") {
  const down = Math.round(price * (downPct / 100));
  const principal = Math.max(0, price - down);
  const months = Math.round(years * 12);
  const monthly = method === "flat" ? flatRateMonthly(principal, ratePct, months) : monthlyPayment(principal, ratePct, months);
  const totalPaid = monthly * months;
  return { down, principal, months, monthly, totalPaid, totalInterest: Math.max(0, totalPaid - principal) };
}
