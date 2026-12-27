// Mirrors calculateCost() in billing-api/src/services/billingService.js. Change both together.
export const FREE_CALLS = 10_000;
export const BULK_FROM = 100_000;

export function priceCalls(calls) {
  const mid = Math.min(Math.max(calls - FREE_CALLS, 0), BULK_FROM - FREE_CALLS);
  const bulk = Math.max(calls - BULK_FROM, 0);
  return {
    lines: [
      { label: "First 10,000", qty: Math.min(calls, FREE_CALLS), rate: 0 },
      { label: "10,001 to 100,000", qty: mid, rate: 0.001 },
      { label: "Above 100,000", qty: bulk, rate: 0.0005 },
    ],
    total: Number((mid * 0.001 + bulk * 0.0005).toFixed(2)),
  };
}
