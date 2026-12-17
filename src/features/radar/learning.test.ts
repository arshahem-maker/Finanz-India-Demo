import { it, expect } from "vitest";
import { LESSON_IDS } from "@/content/lessons/ids";
import { answer, available, finish, fresh, readProgress, visibleUnits } from "./learning";
import { courses, paths } from "./courses";
import { HEART_REFILL_MS, refillHearts } from "@/lib/gamification";
const day = "2026-12-17";
it("preserves every existing India ID and the 22 Italian positions", () => {
  expect(courses.in.map((u) => u.id).sort()).toEqual([...LESSON_IDS].sort());
  expect(courses.it).toHaveLength(22);
  expect(courses.it[13].title).toBe("Open banking");
  for (const units of Object.values(courses)) {
    expect(new Set(units.map((u) => u.question)).size).toBe(units.length);
    for (const u of units) {
      expect(u.options[0]).not.toBe(u.options[1]);
      expect(u.why.length).toBeGreaterThan(20);
    }
  }
});
it("completes all five paths once, keeps skipped separate, offers Radar only at ten", () => {
  let p = fresh("in");
  for (const path of paths) {
    p.path = path;
    expect(visibleUnits("in", p)[0].id).toBe("welcome-to-finanz");
    for (const u of visibleUnits("in", p)) {
      if (p.done.includes(u.id)) continue;
      expect(available("in", p, u), u.id).toBe(true);
      const tried = answer(p, u, u.correct, 1);
      if (u.id === "sip-first-checklist") {
        expect(finish(tried, u, day)).toEqual(tried);
        tried.review = "skipped";
      }
      p = finish(tried, u, day);
      expect(finish(answer(p, u, u.correct, 2), u, day)).toEqual(p);
      if (p.done.length === 10) {
        expect(p.radar).toBe("offer");
        p.radar = "later";
      } else expect(p.radar).toBe(p.done.length < 10 ? "waiting" : "later");
    }
  }
  expect(p.done.length).toBe(17);
  expect(p.kiwis).toBe(17 * 20 + 5 * 50);
  expect(p.review).toBe("skipped");
  expect(p.count).toBe(1);
});
it("does not charge twice on resume and leaves fraud education available", () => {
  const u = courses.in[0];
  const p = answer(fresh("in"), u, 1, 1);
  expect(p.hearts).toBe(4);
  expect(answer(readProgress("in", JSON.stringify(p))!, u, 0, 2)).toEqual(p);
  expect(refillHearts(p, HEART_REFILL_MS + 1).hearts).toBe(5);
  const fraud = courses.in.find((u) => u.id === "shield-upi-kyc-frauds")!;
  const empty = { ...p, hearts: 0 };
  expect(answer(empty, fraud, 0, 2).answers[fraud.id]).toBe(0);
  expect(available("in", empty, fraud)).toBe(true);
  expect(readProgress("it", JSON.stringify(p))).toBeNull();
  expect(readProgress("in", JSON.stringify({ ...p, radar: "active" }))).toBeNull();
  expect(readProgress("in", JSON.stringify({ ...p, done: [u.id, u.id] }))).toBeNull();
});
it("progresses across midnight and spends a freeze on a single missing day", () => {
  let p = { ...fresh("it"), freezes: 1 };
  for (const [i, d] of ["17", "18", "20"].entries()) {
    const u = courses.it[i];
    p = finish(answer(p, u, u.correct, i), u, "2026-12-" + d);
  }
  expect([p.count, p.freezes]).toEqual([3, 0]);
});
