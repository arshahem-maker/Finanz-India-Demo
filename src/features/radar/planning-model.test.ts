import { it, expect } from "vitest";
import {
  amortize,
  debt,
  debtSample,
  followUp,
  mortgage,
  refinance,
  retirement,
  routes,
  season,
} from "./planning-model";
const d = debtSample("it", "2026-12-16");
it("four distinct commitments and the 42% demo ignore duplicate rows and preserve unknowns", () => {
  const view = debt([...d.rows, d.rows[0]], d.income);
  expect(view.total).toBe(61000);
  expect(view.ratio).toBeCloseTo(30.96, 2);
  expect(view.rows[3].principal).toBeNull();
  expect(view.rows[1].principal).toBe(180000);
  expect(view.rows.map((r) => r.bps)).toEqual([750, 0, 550, null]);
  expect(debt(d.rows, null).ratio).toBeNull();
  for (const m of ["it", "in"] as const) {
    const high = debtSample(m, "2026-12-16", true);
    expect(debt(high.rows, high.income).ratio).toBe(42);
  }
});
for (const n of [3999, 4000, 4001])
  it("strict ratio " + n, () => {
    const x = debt([{ ...d.rows[0], payment: n }], 10000);
    expect(x.ratio).toBe(n / 100);
    expect(x.above).toBe(n > 4000);
  });
it("zero rate, adjusted last payment, unknown fees and opposite monthly vs total outcomes", () => {
  expect(amortize({ principal: 100000, bps: 0, months: 3 })).toEqual({
    payment: 33333,
    total: 100000,
    interest: 0,
  });
  const loan = mortgage("it");
  expect(amortize(loan)!.payment * 12).toBe(890400);
  expect(refinance(loan, 300, 120, 0)?.delta).toBe(0);
  expect(refinance(loan, 300, 120, null)?.delta).toBeNull();
  const extended = refinance(loan, 300, 240, 100)!;
  expect(extended.monthly).toBeGreaterThan(0);
  expect(extended.delta).toBeLessThan(0);
  expect(refinance(loan, 0, 120, 0)!.delta).toBeGreaterThan(0);
  for (const key of [0, 481, 1.1, NaN]) expect(refinance(loan, 0, key, 0)).toBeNull();
});
it("730 calendar end and pension fee drag with missing inputs", () => {
  expect(season("2026-09-30")).toBe("review");
  expect(season("2026-10-01")).toBe("closed");
  expect(retirement(120000, 30000, 0, 20)).toMatchObject({ drag: 0, paid: 3000000 });
  expect(retirement(120000, 30000, 100, 20)!.drag).toBeGreaterThan(0);
  expect(retirement(120000, null, 100, 20)).toBeNull();
  expect(retirement(120000, 30000, null, 20)).toBeNull();
});
for (const mod of routes)
  it(mod + " distinct bilingual next steps", () => {
    const all = new Set([0, 1, 2].flatMap((i) => [followUp(mod, i, "it"), followUp(mod, i, "in")]));
    expect(all.size).toBe(6);
    expect([...all].every(Boolean)).toBe(true);
  });
