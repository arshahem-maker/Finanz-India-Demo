import { presetLinks, targets } from "./records";
import { it, expect } from "vitest";
import { configure, defaults, inspect, memberAction, topics } from "./scopes";
it("keeps family and group private until approval and removes access immediately", () => {
  let s = defaults();
  s.scope = "family";
  s.area.push(6);
  s.links = presetLinks("in", {}, ["bill", "mail", "bank"]);
  expect(memberAction(s, "family", "accepted", [0])).toBe(s);
  s = memberAction(memberAction(s, "family", "preview"), "family", "pending");
  expect(inspect(s, "in", { connected: true, opportunity: true }).annual).toBe(0);
  expect(inspect(memberAction(s, "family", "declined"), "in").sources).toEqual([]);
  s = memberAction(s, "family", "accepted", [0, 0, 7]);
  expect(inspect(s, "in").annual).toBe(300000);
  expect(inspect({ ...s, scope: "group" }, "in").annual).toBe(0);
  for (const stage of ["left", "removed"] as const) {
    const next = memberAction(s, "family", stage);
    expect(inspect(next, "in").annual).toBe(0);
    expect(inspect({ ...next, scope: "solo" }, "in").annual).toBe(540000);
  }
  expect(inspect(memberAction(s, "family", "accepted", []), "in").items).toHaveLength(0);
});
it("handles one, zero and every area, with no double counting or fabricated amounts", () => {
  const s = defaults(true);
  expect(s.area.length).toBe(7);
  s.area = topics.map((_, i) => i);
  s.links = presetLinks("it", {}, [...targets]);
  expect(inspect(s, "it", { connected: true, opportunity: true }).annual).toBe(16800);
  expect(inspect(s, "it", { limited: true }).annual).toBe(0);
  expect(inspect(s, "it", { empty: true }).annual).toBe(0);
  expect(inspect(configure(s, { home: "rent", car: false }), "it").active).toHaveLength(9);
  s.area = [0];
  expect(inspect(s, "it").annual).toBe(8400);
  s.dismissed = ["solo-0"];
  expect(inspect(s, "it").annual).toBe(0);
  s.area = [];
  expect(inspect(s, "it").active).toEqual([]);
});
