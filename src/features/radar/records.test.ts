import { it, expect } from "vitest";
import {
  normalize,
  changeLink,
  collect,
  coverage,
  fixture,
  funnelAreas,
  presetLinks,
  providerPage,
  targets,
} from "./records";
import { defaults, inspect } from "./scopes";
it("validates source, market, reference, amount, date and schedule", () => {
  const sample = {
    id: "power",
    kind: "bill",
    minor: 12345,
    currency: "INR",
    date: "2026-12-01",
    merchant: "Power",
    account: "other",
  };
  expect(normalize([sample], "in", "bill", 1)[0].minor).toBe(12345);
  for (const patch of [
    { date: "2026-02-31" },
    { minor: 1.5 },
    { minor: undefined },
    { currency: "EUR" },
    { name: "private" },
    { merchant: "<script>" },
    { kind: "mortgage" },
  ])
    expect(() => normalize([{ ...sample, ...patch }], "in", "bill", 1)).toThrow();
  expect(() => normalize([{ ...sample, kind: "transfer" }], "in", "bank", 1)).toThrow();
  expect(() => normalize([{ ...sample, kind: "mortgage" }], "in", "bank", 1)).toThrow();
});
it("imports paginated rows, deduplicates salary and keeps the separate payslip when the bank goes away", () => {
  const links = presetLinks("in", {}, [...targets]);
  for (const m of ["it", "in"] as const)
    for (const k of targets) expect(fixture(m, k)).not.toHaveLength(0);
  const entries = collect(links);
  expect(entries.filter((e) => e.kind === "income")).toHaveLength(1);
  expect(entries.filter((e) => e.kind === "transfer").reduce((v, e) => v + e.minor, 0)).toBe(0);
  expect(funnelAreas.every((i) => coverage(entries).includes(i))).toBe(true);
  const first = providerPage("in", "bank", 1);
  expect(first.next).toBe(4);
  expect(providerPage("in", "bank", 1, 8).next).toBeNull();
  const removed = changeLink(links, "bank", {
    status: "revoked",
    revision: 2,
    records: links.bank!.records,
  });
  expect(removed.bank?.records).toHaveLength(0);
  expect(
    collect(removed)
      .filter((e) => e.kind === "income")
      .map((e) => e.source),
  ).toEqual(["pay"]);
  expect(changeLink(removed, "bank", links.bank!)).toBe(removed);
  expect(changeLink(links, "bank", links.bank!)).toBe(links);
});
it("recomputes estimates after revision and invalidates every non-ready state", () => {
  const s = defaults();
  s.links = presetLinks("in", {}, ["bill"]);
  expect(inspect(s, "in").annual).toBe(300000);
  s.links = changeLink(s.links, "bill", {
    status: "ready",
    revision: 2,
    records: fixture("in", "bill", 2),
  });
  expect(inspect(s, "in").annual).toBe(312000);
  for (const status of [
    "disconnected",
    "stale",
    "revoked",
    "partial",
    "failed",
    "expired",
  ] as const) {
    const links = changeLink(s.links, "bill", {
      status,
      revision: 3,
      records: s.links.bill!.records,
    });
    expect(inspect({ ...s, links }, "in", { opportunity: true }).annual).toBe(0);
  }
});
