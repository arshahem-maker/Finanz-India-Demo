import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { activeTab, money, tabs } from "./model";
import { isSampleSurface } from "@/lib/lab/surface";
import { parseScenario } from "@/lib/lab/scenario";

it("keeps Radar separate from the variant-dependent bar", () => {
  expect(tabs(true)).toEqual(["home", "path", "money", "tips", "space"]);
  expect(tabs(false)).toEqual(["home", "path", "money", "space"]);
  expect(activeTab("tips", false)).toBe("home");
  expect(activeTab("__proto__", true)).toBe("home");
  expect(activeTab("radar", true)).toBe("radar");
});
it("recognizes exact sample route segments", () => {
  for (const route of ["/it", "/in", "/lab/in", "/lab/it"])
    expect(isSampleSurface(route)).toBe(true);
  for (const route of ["/invest", "/items", "/laboratory", "/home", "/api/shop"])
    expect(isSampleSurface(route)).toBe(false);
  expect(parseScenario({ preset: "constructor" }).issues[0]?.kind).toBe("unknown_preset");
});
it("formats separate minor-unit examples", () => {
  expect(money("in", 12345678)).toContain("1,23,456.78");
  expect(money("it", 12345678)).toContain("123.456,78");
  expect(() => money("it", 0.5)).toThrow();
});
it("pins the observed v100 colour tokens alongside the v2 checks", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  for (const [key, value] of Object.entries({
    ink: "0e0f0c",
    forest: "17380e",
    accent: "88e649",
    dark: "061700",
    pale: "f2f7ee",
    count: "ffc400",
    alert: "ff8a80",
    muted: "98a692",
  }))
    expect(css).toMatch(new RegExp("--r-" + key + ":\\s*#" + value + ";"));
});
