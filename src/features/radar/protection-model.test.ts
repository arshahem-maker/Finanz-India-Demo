import { expect, it } from "vitest";
import {
  bills,
  covers,
  sampleBill,
  policy,
  compare,
  equivalent,
  verified,
  change,
  initialFolder,
  dates,
  status,
} from "./protection-model";
import { after } from "./feed-model";
import { reply } from "./kiwi-model";
const day = "2026-12-16";
for (const m of ["it", "in"] as const) {
  for (const id of bills)
    it(m + " bill " + id + " validates both dates and preserves fees", () => {
      const b = sampleBill(id, m, day);
      expect(verified(b, day)).toBe(true);
      for (const bad of [
        { start: "2026-02-29" },
        { end: "2027-01-01" },
        { start: day },
        { rate: 0 },
        { fixed: -1 },
        { units: Infinity },
        { start: "2020-12-01" },
      ])
        expect(verified({ ...b, ...bad }, day)).toBe(false);
      expect(compare(b, day, b.rate, b.fixed, 0)?.saving).toBe(0);
      expect(compare(b, day, b.rate + 10, b.fixed, 0)!.saving).toBeLessThan(0);
      expect(compare(b, day, null, b.fixed, 0)).toBeNull();
      expect(compare(b, after(day, 90), b.rate, b.fixed, 0)).toBeNull();
      expect(compare(b, after(day, 89), b.rate, b.fixed, 0)).not.toBeNull();
      expect(compare({ ...b, units: 0 }, day, 1, b.fixed, 0)?.saving).toBe(0);
    });
  for (const id of covers)
    it(m + " policy " + id + " compares terms before prices", () => {
      const terms = policy(id, m, day);
      expect(dates(day, terms.end)).toBe(88);
      expect(equivalent(terms, { ...terms, premium: 1 })).toBe(true);
      for (const bad of [
        { sum: 10 },
        { start: day },
        { end: day },
        { limit: 3 },
        { exclusion: null },
        { excess: null },
        { excess: 1 },
      ])
        expect(equivalent(terms, { ...terms, ...bad })).toBe(false);
    });
}
it("explicit kWh rates, fixed fees, taxes and discount expiry", () => {
  const b = sampleBill(0, "it", day);
  expect(compare(b, day, 109, b.fixed, 0)).toMatchObject({
    base: 47937,
    year: 39907,
    saving: 8030,
    second: 47937,
    payback: 0,
  });
  expect(compare(b, day, 109, b.fixed, 8030)).toMatchObject({ saving: 0, payback: 12 });
  expect(compare(b, day, 109, b.fixed, 8031)).toMatchObject({ saving: -1, payback: 13 });
  expect(compare({ ...b, units: 400 }, day, 109, b.fixed, 0)?.saving).toBe(16060);
});
it("one callback, explicit cancellation, no stale household data or replay after removal", () => {
  let f = change(initialFolder(), 4, "added", day, { terms: policy(4, "in", day) });
  expect(change(f, 4, "added", day)).toBe(f);
  f = change(f, 4, "linked", day);
  const patch = { appointment: after(day, 1) };
  f = change(f, 4, "requested", day, patch);
  expect(change(f, 4, "requested", day, patch)).toBe(f);
  const response = (shared = false) =>
    reply("policy", {
      day,
      market: "in",
      lesson: "Intro",
      entries: [],
      areas: [2],
      shared,
      documents: Object.values(f.docs),
    }).text;
  expect(response()).toContain("Sample callback");
  expect(response(true)).not.toContain("Sample callback");
  f = change(f, 4, "cancelled", day);
  expect(status(f.docs[4]!, "in", day)).not.toContain(after(day, 1));
  f = change(f, 4, "requested", day, patch);
  f = change(f, 4, "removed", day);
  expect(f.receipts.slice(0, 2).map((r) => r.action)).toEqual(["removed", "cancelled"]);
  expect(response()).toContain("No linked policies");
  expect(change(f, 4, "finished", day)).toBe(f);
});
