import { it, expect } from "vitest";
import { collect, presetLinks, changeLink } from "./records";
import { summary, project, propose, corrected, parseAmount, rowId } from "./wallet-model";
const links = presetLinks("it", {}, ["bank", "bill", "broker", "cover"]);
const rows = collect(links);
const day = "2026-12-16";
it("reconciles reference assets, repayments, refunds and paired transfers without treating bills as assets", () => {
  const view = summary(rows, day);
  expect(view.total).toBe(1665971);
  expect(view.liquid).toBe(1035971);
  expect(view.income).toBe(180000);
  expect(view.expense).toBe(32000 - 2000 + 8500 + 72000 + 500 + 8600 + 48000);
  expect(view.flow).toBe(view.income - view.expense);
  expect(view.unmatched).toEqual([]);
  expect(
    summary(
      rows.filter((e) => e.id !== "send"),
      day,
    ).unmatched,
  ).toHaveLength(1);
  expect(summary(rows, "2026-11-30").total).toBe(0);
  expect(summary(rows, "2027-01-01").rows).toHaveLength(0);
});
it("corrections follow only the original source revision and never restore lost access", () => {
  const state = { manual: [], corrections: { [rowId(rows[0])]: 100 } };
  expect(corrected(rows, state)[0].minor).toBe(100);
  const next = changeLink(links, "bank", { status: "disconnected", revision: 2, records: [] });
  expect(summary(corrected(collect(next), state), day).total).toBe(630000);
  expect(rows[0].minor).toBe(423971);
});
it("checks minor units, projection rounding and buffer limits", () => {
  expect(parseAmount("45,07")).toBe(4507);
  for (const input of ["1.001", "-1", "1e4", ""]) expect(parseAmount(input)).toBeNull();
  expect(project(10000, 100, 0)[29].end).toBe(46000);
  expect(project(10000, 0, 12)[0].end).toBe(11267);
  expect(project(10000, 100, 16)).toEqual([]);
  expect(propose(15000, 10000, 8000, false)).toBe(2000);
  expect(propose(-500, 10000, 0, false)).toBe(0);
  expect(propose(5200, 5500, 0, true)).toBe(1200);
});
