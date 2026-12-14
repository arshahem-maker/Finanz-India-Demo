import { describe, expect, it } from "vitest";

import { investedAfter, lakh, lesson1Chart, realValueAfter, savedTotal } from "@/lib/lesson1";

// Lesson 1 numbers (MASTER_PROMPT_V2 §15.1): saved ₹4,80,000; real ≈ ₹3,07,133; invested ≈ ₹11,37,998.
describe("Lesson 1 numbers", () => {
  it("saves ₹2,000 a month for 20 years", () => {
    expect(savedTotal()).toBe(480000);
  });

  it("real value at 5% inflation is about ₹3,07,133", () => {
    expect(Math.abs(realValueAfter(240) - 307133)).toBeLessThanOrEqual(1);
  });

  it("invested at 8% a year is about ₹11,37,998", () => {
    expect(Math.abs(investedAfter(240) - 1137998)).toBeLessThanOrEqual(1);
  });

  it("formats lakh with one decimal place", () => {
    expect(lakh(480000)).toBe("4.8");
    expect(lakh(1137998)).toBe("11.4");
  });

  it("chart tiles show the saved amount, the loss to inflation and the invested amount", () => {
    const inflation = lesson1Chart("lesson1-inflation");
    expect(inflation.tiles.map((t) => t.value)).toEqual(["₹4.8 LAKH", "−₹1.7 LAKH"]);
    const invested = lesson1Chart("lesson1-invested");
    expect(invested.tiles.map((t) => t.value)).toEqual(["₹4.8 LAKH", "₹11.4 LAKH"]);
  });

  it("chart series have 21 yearly points and end at the final values", () => {
    const { series } = lesson1Chart("lesson1-invested");
    expect(series.map((s) => s.label)).toEqual(["You save", "Real value", "Invested"]);
    for (const s of series) expect(s.points).toHaveLength(21);
    expect(series[0].points[20]).toBe(480000);
    expect(Math.round(series[2].points[20])).toBe(Math.round(investedAfter(240)));
  });
});
