import { describe, it, expect } from "vitest";
import { nickname, initial, restore, problems } from "./welcome-model";
describe("sample profile", () => {
  it("validates storage before resuming", () => {
    const start = initial(true);
    expect(restore(JSON.stringify(start))).toEqual(start);
    for (const x of [
      null,
      "{",
      "null",
      JSON.stringify({ ...start, topic: 5 }),
      JSON.stringify({ ...start, step: "exercise" }),
      JSON.stringify({ ...start, age: 30 }),
    ])
      expect(restore(x)).toBeNull();
  });
  it("keeps Unicode and punctuation without markup or unbounded input", () => {
    expect(nickname.parse("  L'été - Fin! ")).toBe("L'été - Fin!");
    expect(nickname.parse("कीवी")).toBe("कीवी");
    for (const bad of ["", "   ", "!", "a".repeat(33), "<x>", "A\u202eB"])
      expect(nickname.safeParse(bad).success).toBe(false);
  });
  it("has exactly one usable explanation and two distinct choices per prompt", () => {
    for (const bank of Object.values(problems)) {
      expect(bank).toHaveLength(4);
      for (const row of bank) {
        expect(new Set(row.options).size).toBe(2);
        expect(row.options[row.correct]).toBeTruthy();
        expect(row.why.length).toBeGreaterThan(30);
      }
    }
  });
});
