import { test, expect } from "vitest";
import {
  emptyPortfolio,
  quantity,
  positions,
  preview,
  confirmTrade,
  reverse,
  manual,
  watch,
  cash,
  snapshot,
  stale,
  currency,
  value,
  type Context,
} from "./invest-model";
import type { Entry } from "./records";
const us: Context = { market: "it", region: "us", day: "2026-12-17", stamp: "2026-12-16" };
const start = emptyPortfolio();
test("integer micro-units and half-up minor amounts", () => {
  expect(quantity("0,000001")).toBe(1);
  for (const x of ["-1", "1e3", "0", "0.0000001", "100000"]) expect(quantity(x)).toBeNull();
  expect(value(500000, 1)).toBe(1);
});
test("all prices reconcile at either cash boundary and fractional amounts", () => {
  for (let id = 0; id < 6; id++)
    for (const amount of [1, 37, 1000, 12345, 99950]) {
      const draft = preview(us, start, id, amount);
      if (typeof draft === "string") throw Error(draft);
      expect(cash(start)).toBe(100000);
      const p = confirmTrade(us, start, draft);
      expect(cash(p)).toBe(100000 - amount - 50);
      expect(confirmTrade(us, p, draft)).toBe(p);
      expect(confirmTrade(us, start, { ...draft, fee: 0 })).toBe(start);
      expect(confirmTrade({ ...us, day: "2026-12-18" }, start, draft)).toBe(start);
      const rows = positions(us, p, []);
      expect(rows[0].basis).toBe(amount + 50);
      expect(snapshot(rows, 0).total + cash(p)).toBe(99950);
      const closed = reverse(us, p, 1);
      expect(reverse(us, closed, 1)).toBe(closed);
      expect(cash(closed)).toBe(100000);
      expect(positions(us, closed, [])).toEqual([]);
      expect(confirmTrade(us, closed, draft)).toBe(closed);
    }
});
test("no orders outside Italian US exercise or on missing and expired quotes", () => {
  for (const region of ["local", "empty", "latam"] as const)
    expect(preview({ ...us, region }, start, 0, 50)).toBe("unsupported");
  expect(preview({ ...us, market: "in" }, start, 0, 50)).toBe("unsupported");
  expect(preview(us, start, 6, 50)).toBe("unsupported");
  expect(preview(us, start, 1, 99951)).toBe("funds");
  expect(preview(us, start, 1, 0)).toBe("amount");
  expect(stale({ ...us, day: "2026-12-19" })).toBe(false);
  for (const day of ["2026-12-20", "2026-12-15", "invalid"])
    expect(preview({ ...us, day }, start, 1, 50)).toBe("stale");
});
test("watching adds no value, edits replace, unpriced excluded and close is dated", () => {
  const c = { ...us, region: "latam" } as const;
  const h = { id: 0, units: 1000000, day: c.day, basis: null };
  const watched = watch(start, 0);
  expect(positions(c, watched, [])).toEqual([]);
  const p = manual(manual(watched, h), { ...h, units: 2000000 });
  const rows = positions(c, manual(p, { ...h, id: 6 }), []);
  expect(currency(c)).toBe("BRL");
  expect(snapshot(rows, 0)).toMatchObject({ total: 70400, missing: 1, delta: -9600 });
  expect(snapshot(rows, 1).points.at(-1)).toBe(70400);
  expect(manual(p, { ...h, units: 0 }).history).toHaveLength(3);
});
test("broker evidence is distinct by id, date, region and currency", () => {
  const e = {
    source: "broker",
    kind: "holding",
    units: 2,
    minor: 4000,
    currency: "EUR",
    date: us.day,
    id: "b",
    merchant: "Example",
  } as Entry;
  const c = { ...us, region: "local" } as const;
  const rows = positions(c, start, [
    e,
    e,
    { ...e, id: "a", currency: "INR" },
    { ...e, id: "f", date: "2027-01-01" },
  ]);
  expect(snapshot(rows, 1)).toMatchObject({ total: 4000, delta: null });
  expect(positions(us, start, [e])).toEqual([]);
});
