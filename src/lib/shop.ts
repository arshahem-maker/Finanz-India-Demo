// Kiwi shop (MASTER_PROMPT 8.11). Kiwis are cosmetic. Nothing here can buy anything financial.
export const SHOP_ITEMS = {
  "theme-saffron": { kind: "theme", label: "Diwali saffron", price: 60 },
  "theme-teal": { kind: "theme", label: "Monsoon teal", price: 60 },
  "frame-gold": { kind: "frame", label: "Gold frame", price: 40 },
  "frame-leaf": { kind: "frame", label: "Leaf frame", price: 40 },
} as const;

export type ShopItemId = keyof typeof SHOP_ITEMS;

export const SHOP_ITEM_IDS = Object.keys(SHOP_ITEMS) as ShopItemId[];

export function isShopItemId(value: string): value is ShopItemId {
  return (SHOP_ITEM_IDS as string[]).includes(value);
}

/** Returns the new kiwi balance and owned list, or null when the item is already owned or too expensive. */
export function buyShopItem(
  state: { kiwis: number; owned: readonly string[] },
  item: ShopItemId,
): { kiwis: number; owned: string[] } | null {
  if (state.owned.includes(item)) return null;
  const price = SHOP_ITEMS[item].price;
  if (state.kiwis < price) return null;
  return { kiwis: state.kiwis - price, owned: [...state.owned, item] };
}

export type ThemeId = "lime" | "saffron" | "teal";
export type FrameId = "none" | "gold" | "leaf";

/** Lime is free and always available. The other themes and frames are kiwi purchases. */
export function canUse(
  owned: readonly string[],
  kind: "theme" | "frame",
  id: ThemeId | FrameId,
): boolean {
  if (kind === "theme") return id === "lime" || owned.includes(`theme-${id}`);
  return id === "none" || owned.includes(`frame-${id}`);
}
