import { it, expect } from "vitest";
import {
  advance,
  start,
  transition,
  snapshot,
  eventName,
  groups,
  flags,
  actions,
  destinations,
  type ExperimentEvent,
  type Group,
  type Flag,
  type Action,
  type Destination,
} from "./experiment";
import { defaultScenario } from "./scenario";

it("advances virtual dates through leap days, short months and year ends", () => {
  expect(advance("2028-01-31", "month")).toBe("2028-02-29");
  expect(advance("2027-01-31", "month")).toBe("2027-02-28");
  expect(advance("2028-02-28", 1)).toBe("2028-02-29");
  expect(advance("2028-12-30", 3)).toBe("2029-01-02");
  expect(advance("9999-12-31", "month")).toBe("9999-12-31");
});
it("replays all registered controls from a clean fixture without changing the source", () => {
  const events: ExperimentEvent[] = [
    ...Object.entries(groups).flatMap(([key, values]) =>
      values.slice(1).map((_, index) => ({ kind: "select" as const, key: key as Group, index })),
    ),
    ...Object.keys(flags).map((key) => ({ kind: "toggle" as const, key: key as Flag })),
    ...Object.keys(actions).map((key) => ({ kind: "run" as const, key: key as Action })),
    ...Object.keys(destinations).map((key) => ({ kind: "jump" as const, key: key as Destination })),
  ];
  expect(events.length).toBeGreaterThan(90);
  const initial = start(defaultScenario());
  const run = () =>
    events.reduce((state, event) => {
      expect(eventName(event)).toBeTruthy();
      const next = transition(state, event);
      expect(next.issue).toBe("");
      expect(next.revision).toBe(state.revision + 1);
      return next;
    }, initial);
  const a = run(),
    b = run();
  expect(a).toEqual(b);
  expect(snapshot(a)).toEqual(snapshot(b));
  expect(initial).toEqual(start(defaultScenario()));
  expect(a.date).toBe("2027-01-21");
});
it("rejects disconnected, empty and missing partner contradictions", () => {
  const initial = start(defaultScenario());
  const disconnected = transition(initial, { kind: "select", key: "region", index: 2 });
  expect(transition(disconnected, { kind: "toggle", key: "mail" }).issue).toContain("LATAM");
  expect(
    transition(start(defaultScenario("nothing-to-optimize")), {
      kind: "toggle",
      key: "opportunity",
    }).issue,
  ).toBeTruthy();
  expect(transition(initial, { kind: "select", key: "partner", index: 4 }).issue).toBeTruthy();
  expect(() => transition(initial, { kind: "select", key: "nav", index: 2 })).toThrow();
});

it("retains the reference inventory without duplicate IDs or missing translations", async () => {
  const { catalog, categories } = await import("./catalog");
  expect(new Set(catalog.map((c) => c.id)).size).toBe(38);
  expect(categories.it.map((_, kind) => catalog.filter((c) => c.kind === kind).length)).toEqual([
    13, 5, 11, 8, 1,
  ]);
  expect(catalog.every((c) => c.it && c.in)).toBe(true);
});
