import { expect, it } from "vitest";
import {
  compile,
  explain,
  fires,
  reason,
  restoreBook,
  sample,
  templates,
  threshold,
  tick,
  type Rule,
  type World,
} from "./automation-model";
import { targets } from "./records";
const date = "2026-12-16";
const world: World = {
  market: "in",
  date,
  personal: true,
  sources: [...targets],
  hour: 9,
  quietFrom: 22,
  quietTo: 7,
};
for (const market of ["it", "in"] as const)
  for (const [id, template] of templates.entries()) {
    const w = { ...world, market, date: id === 1 ? "2026-12-21" : date };
    const r: Rule = { id, version: 1, start: date, threshold: threshold(id, market), active: true };
    const book = restoreBook(null);
    book.prefs.permission = true;
    book.rules = [r];
    it(market + " · " + template[1] + " boundary, false, duplicate and withdrawal", () => {
      const signal = sample(id, market, w.date);
      expect(fires(r, signal)).toBe(true);
      expect(fires(r, { ...signal, value: r.threshold })).toBe(id !== 3);
      expect(fires(r, { ...signal, value: id === 3 ? r.threshold + 1 : r.threshold - 1 })).toBe(
        false,
      );
      expect(fires(r, { ...signal, valid: false })).toBe(false);
      expect(reason(r, w, book)).toBe("sent");
      expect(reason({ ...r, active: false }, w, book)).toBe("paused");
      expect(reason(r, { ...w, hour: 22 }, book)).toBe("quiet");
      expect(reason(r, { ...w, personal: false }, book)).toBe("scope");
      expect(reason(r, w, { ...book, prefs: { ...book.prefs, permission: false } })).toBe(
        "permission",
      );
      expect(reason(r, w, { ...book, prefs: { ...book.prefs, topics: [] } })).toBe("topic");
      if (template[3]) expect(reason(r, { ...w, sources: [] }, book)).toBe("source");
      const once = tick(book, w, r);
      const twice = tick(once, w, r);
      expect(twice.log.filter((e) => e.reason === "sent")).toHaveLength(1);
      expect(reason(r, w, twice)).toBe("duplicate");
      expect(restoreBook(JSON.stringify(twice))).toEqual(twice);
      expect(explain(id, market, date)).not.toMatch(/undefined|NaN|Infinity/);
      expect(
        compile(
          market === "it"
            ? "Quando " + template[0] + " allora avvisami"
            : "When " + template[1] + " then alert me",
          market,
        ),
      ).toBe(id);
    });
  }
it("bounds catchup and respects weekly cooldown across month end", () => {
  const book = restoreBook(null);
  book.prefs.permission = true;
  book.prefs.frequency = 1;
  book.rules = [{ id: 1, version: 1, threshold: 1, start: date, active: true }];
  book.checked = date;
  const later = tick(book, { ...world, date: "2027-01-16" });
  expect(later.log).toHaveLength(7);
  expect(later.log.filter((e) => e.reason === "sent").map((e) => e.date)).toEqual(["2027-01-11"]);
  expect(tick(later, { ...world, date: "2027-01-16" })).toBe(later);
  const mock = { value: 1, valid: true, previous: 0 };
  expect(reason(book.rules[0], { ...world, date: "2027-01-17" }, later, mock)).toBe("frequency");
  expect(reason(book.rules[0], { ...world, date: "2027-01-18" }, later, mock)).toBe("sent");
});
it("never compiles payments, scripts, malformed state or duplicate definitions", () => {
  expect(templates).toHaveLength(15);
  expect(compile("When Salary arrives then send 1000", "in")).toBeUndefined();
  expect(compile("When Salary arrives then alert me; run()", "in")).toBeUndefined();
  const bad = { id: 1, version: 1, threshold: 1, start: date, active: true };
  expect(restoreBook(JSON.stringify({ ...restoreBook(null), rules: [bad, bad] })).rules).toEqual(
    [],
  );
});
