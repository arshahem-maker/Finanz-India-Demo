import { describe, expect, it } from "vitest";

import { buyShopItem, isShopItemId, SHOP_ITEMS } from "@/lib/shop";

describe("buyShopItem", () => {
  it("spends the price and records ownership", () => {
    expect(buyShopItem({ kiwis: 100, owned: [] }, "theme-saffron")).toEqual({
      kiwis: 100 - SHOP_ITEMS["theme-saffron"].price,
      owned: ["theme-saffron"],
    });
  });

  it("refuses an item already owned, so it cannot be bought twice", () => {
    expect(buyShopItem({ kiwis: 500, owned: ["frame-gold"] }, "frame-gold")).toBeNull();
  });

  it("refuses when the balance is short", () => {
    expect(buyShopItem({ kiwis: 39, owned: [] }, "frame-leaf")).toBeNull();
  });

  it("allows an exact balance", () => {
    expect(buyShopItem({ kiwis: 40, owned: [] }, "frame-leaf")).toEqual({
      kiwis: 0,
      owned: ["frame-leaf"],
    });
  });
});

describe("isShopItemId", () => {
  it("accepts catalogue ids only", () => {
    expect(isShopItemId("theme-teal")).toBe(true);
    expect(isShopItemId("theme-unknown")).toBe(false);
    expect(isShopItemId("__proto__")).toBe(false);
  });
});

import { canUse } from "@/lib/shop";

describe("canUse", () => {
  it("lime and no frame are always available", () => {
    expect(canUse([], "theme", "lime")).toBe(true);
    expect(canUse([], "frame", "none")).toBe(true);
  });

  it("a purchased theme or frame becomes available, and nothing else", () => {
    expect(canUse([], "theme", "saffron")).toBe(false);
    expect(canUse(["theme-saffron"], "theme", "saffron")).toBe(true);
    expect(canUse(["theme-saffron"], "theme", "teal")).toBe(false);
    expect(canUse(["frame-gold"], "frame", "gold")).toBe(true);
  });
});
