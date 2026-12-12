"use client";

import { useEffect, useState } from "react";

import { Card } from "@/components/ui/card";
import { isLocalMode } from "@/lib/lead-client";
import { canUse, FrameId, SHOP_ITEMS, ShopItemId, ThemeId } from "@/lib/shop";
import { useAppStore } from "@/lib/store/app-store";

const THEMES: { id: ThemeId; itemId: ShopItemId | null; label: string }[] = [
  { id: "lime", itemId: null, label: "Classic lime" },
  { id: "saffron", itemId: "theme-saffron", label: SHOP_ITEMS["theme-saffron"].label },
  { id: "teal", itemId: "theme-teal", label: SHOP_ITEMS["theme-teal"].label },
];

const FRAMES: { id: FrameId; itemId: ShopItemId | null; label: string }[] = [
  { id: "none", itemId: null, label: "No frame" },
  { id: "gold", itemId: "frame-gold", label: SHOP_ITEMS["frame-gold"].label },
  { id: "leaf", itemId: "frame-leaf", label: SHOP_ITEMS["frame-leaf"].label },
];

/**
 * The kiwi shop (MASTER_PROMPT 8.11): a streak freeze, accent themes and profile frames. Kiwis are cosmetic.
 * Cloud mode buys through the server, which spends kiwis and records ownership. Local mode uses the device copy.
 */
export function ShopCard() {
  const kiwis = useAppStore((s) => s.kiwis);
  const streak = useAppStore((s) => s.streak);
  const owned = useAppStore((s) => s.owned);
  const theme = useAppStore((s) => s.theme);
  const frame = useAppStore((s) => s.frame);
  const applyShop = useAppStore((s) => s.applyShop);
  const buyShopLocal = useAppStore((s) => s.buyShopLocal);
  const buyStreakFreezeLocal = useAppStore((s) => s.buyStreakFreeze);
  const applyShopStats = useAppStore((s) => s.applyShopStats);
  const setTheme = useAppStore((s) => s.setTheme);
  const setFrame = useAppStore((s) => s.setFrame);
  const [message, setMessage] = useState<string | null>(null);

  // Cloud mode: the server owns the kiwi balance and the owned list. Load them when the card opens.
  useEffect(() => {
    if (isLocalMode()) return;
    let active = true;
    fetch("/api/shop")
      .then((res) => (res.ok ? (res.json() as Promise<{ kiwis: number; owned: string[] }>) : null))
      .then((body) => {
        if (active && body) applyShop(body);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [applyShop]);

  async function buy(itemId: ShopItemId, label: string) {
    if (isLocalMode()) {
      setMessage(
        buyShopLocal(itemId)
          ? `${label} added.`
          : `You need ${SHOP_ITEMS[itemId].price} kiwis for ${label}.`,
      );
      return;
    }
    const res = await fetch("/api/shop/buy", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ item: itemId }),
    });
    if (res.ok) {
      const body = (await res.json()) as { kiwis: number; owned: string[] };
      applyShop(body);
      setMessage(`${label} added.`);
    } else {
      setMessage(
        res.status === 402
          ? `You need ${SHOP_ITEMS[itemId].price} kiwis for ${label}.`
          : "Could not buy yet. Try again.",
      );
    }
  }

  async function buyFreeze() {
    if (isLocalMode()) {
      setMessage(
        buyStreakFreezeLocal() ? "Streak freeze added." : "You need 100 kiwis for a streak freeze.",
      );
      return;
    }
    const res = await fetch("/api/shop/streak-freeze", { method: "POST" });
    if (res.ok) {
      const body = (await res.json()) as { stats: { kiwis: number; streak: typeof streak } };
      applyShopStats(body.stats);
      setMessage("Streak freeze added.");
    } else {
      setMessage(
        res.status === 402
          ? "You need 100 kiwis for a streak freeze."
          : "Could not buy yet. Try again.",
      );
    }
  }

  return (
    <Card className="space-y-4 bg-white p-5">
      <h2 className="text-forest-900 font-semibold">Kiwi shop</h2>
      <p className="text-forest-700 text-sm">
        Kiwis are cosmetic. They never buy anything financial. You have {kiwis} kiwis.
      </p>

      <section aria-labelledby="shop-freeze" className="space-y-2">
        <h3 id="shop-freeze" className="text-forest-800 text-sm font-semibold">
          Streak freeze
        </h3>
        <p className="text-forest-700 text-xs">
          Keeps your streak through one missed day. You hold {streak.freezes}.
        </p>
        <button
          type="button"
          onClick={() => void buyFreeze()}
          disabled={kiwis < 100}
          className="border-forest-900 text-forest-900 w-full rounded-2xl border-2 bg-white px-4 py-3 font-semibold disabled:opacity-50"
        >
          Streak freeze · 100 kiwis
        </button>
      </section>

      <section aria-labelledby="shop-theme" className="space-y-2">
        <h3 id="shop-theme" className="text-forest-800 text-sm font-semibold">
          App theme
        </h3>
        <ul className="space-y-2">
          {THEMES.map((t) => {
            const has = canUse(owned, "theme", t.id);
            const equipped = theme === t.id;
            return (
              <li key={t.id} className="flex items-center justify-between gap-2">
                <span className="text-forest-900 text-sm">{t.label}</span>
                {equipped ? (
                  <span className="text-forest-700 text-xs font-semibold">Equipped</span>
                ) : has ? (
                  <button
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className="text-forest-900 text-sm font-semibold underline"
                  >
                    Use
                  </button>
                ) : t.itemId ? (
                  <button
                    type="button"
                    onClick={() => void buy(t.itemId as ShopItemId, t.label)}
                    disabled={kiwis < SHOP_ITEMS[t.itemId].price}
                    className="text-forest-900 text-sm font-semibold underline disabled:opacity-50"
                  >
                    Buy · {SHOP_ITEMS[t.itemId].price} kiwis
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="shop-frame" className="space-y-2">
        <h3 id="shop-frame" className="text-forest-800 text-sm font-semibold">
          Profile frame
        </h3>
        <ul className="space-y-2">
          {FRAMES.map((f) => {
            const has = canUse(owned, "frame", f.id);
            const equipped = frame === f.id;
            return (
              <li key={f.id} className="flex items-center justify-between gap-2">
                <span className="text-forest-900 text-sm">{f.label}</span>
                {equipped ? (
                  <span className="text-forest-700 text-xs font-semibold">Equipped</span>
                ) : has ? (
                  <button
                    type="button"
                    onClick={() => setFrame(f.id)}
                    className="text-forest-900 text-sm font-semibold underline"
                  >
                    Use
                  </button>
                ) : f.itemId ? (
                  <button
                    type="button"
                    onClick={() => void buy(f.itemId as ShopItemId, f.label)}
                    disabled={kiwis < SHOP_ITEMS[f.itemId].price}
                    className="text-forest-900 text-sm font-semibold underline disabled:opacity-50"
                  >
                    Buy · {SHOP_ITEMS[f.itemId].price} kiwis
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      {message ? (
        <p role="status" className="text-forest-700 text-sm">
          {message}
        </p>
      ) : null}
    </Card>
  );
}
