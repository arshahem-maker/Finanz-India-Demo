import { it, expect } from "vitest";
import { catalog } from "@/lib/lab/catalog";
import { evaluate, ledger, rank, rules, sampleEvidence, type Route } from "./rules";
const day = "2026-12-16";
it("preserves types and 38 unique source variants", () => {
  expect(new Set(catalog.map((c) => c.id)).size).toBe(38);
  expect(Object.keys(rules)).toHaveLength(38);
  expect([0, 1, 2, 3, 4].map((n) => catalog.filter((c) => c.kind === n).length)).toEqual([
    13, 5, 11, 8, 1,
  ]);
});
const routes: Route[] = ["home", "push", "detail", "queue"];
for (const { id } of catalog) {
  for (const active of [false, true])
    for (const small of [false, true])
      for (const route of routes) {
        it([id, active, small, route].join("/"), () => {
          const e = sampleEvidence(id, "it", day, active, small);
          const result = evaluate(e, "it", day, route);
          const financial = ["usage", "compare"].includes(rules[id][1]);
          expect(result.route).toBe(route);
          expect(result.deliver).toBe(active && (!small || !financial || route === "detail"));
          if (!financial || !active) expect(result.net).toBeNull();
          if (!active) expect(result.reason).toBe("inactive");
        });
      }
  it(id + " has no invented unknown amount", () => {
    const e = { ...sampleEvidence(id, "in", day), minor: null };
    expect(evaluate(e, "in", day, "detail").net).toBeNull();
    expect(evaluate({ ...e, approved: false }, "in", day, "queue").deliver).toBe(false);
  });
}
it("filters expired, conflicting, cancelled, reversed, unapproved and foreign signals", () => {
  const base = sampleEvidence("B1", "it", day);
  for (const minor of [2999, 3000, 3001])
    expect(evaluate({ ...base, minor }, "it", day, "queue").deliver).toBe(minor >= 3000);
  const other = sampleEvidence("B3*", "it", day);
  const fx = sampleEvidence("N3", "it", day);
  const rows = [
    base,
    base,
    other,
    fx,
    sampleEvidence("C1", "in", day),
    { ...base, expires: day },
    { ...base, present: false },
  ];
  expect(ledger(rows, "it", day)).toEqual({
    recurring: 4800,
    oneTime: 4800,
    claimed: 0,
    confirmed: 0,
  });
  for (const status of ["dismissed", "completed", "reversed"] as const)
    expect(rank([{ ...base, status }], "it", day)).toEqual([]);
  expect(rank(rows, "it", base.expires)).toEqual([]);
  expect(
    rank([sampleEvidence("I1", "it", day), sampleEvidence("I2", "it", day)], "it", day).map(
      (r) => r.id,
    ),
  ).toEqual(["I2"]);
});
