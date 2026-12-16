"use client";

import { useEffect, useState } from "react";

import { Emoji } from "@/components/fz";
import type { EmojiName } from "@/content/emoji-manifest";
import { isLocalMode } from "@/lib/lead-client";
import { canUse, FrameId, SHOP_ITEMS, ShopItemId } from "@/lib/shop";
import { useAppStore } from "@/lib/store/app-store";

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
  const frame = useAppStore((s) => s.frame);
  const applyShop = useAppStore((s) => s.applyShop);
  const buyShopLocal = useAppStore((s) => s.buyShopLocal);
  const buyStreakFreezeLocal = useAppStore((s) => s.buyStreakFreeze);
  const applyShopStats = useAppStore((s) => s.applyShopStats);
  const setFrame = useAppStore((s) => s.setFrame);
  const [message, setMessage] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);

  async function purchase(action: () => Promise<void>, item?: ShopItemId) {
    if (busy) return;
    setBusy(true);
    setMessage("Checking purchase…");
    try {
      await action();
    } catch {
      // A dropped reply is ambiguous. Never automatically repeat a spend.
      const sentAt = Date.now();
      const receipt = await fetch("/api/shop", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
      if (
        receipt &&
        Array.isArray(receipt.owned) &&
        Number.isSafeInteger(receipt.kiwis) &&
        useAppStore.getState().confirmedAt <= sentAt
      ) {
        applyShop(receipt);
        if (item && receipt.owned.includes(item)) {
          setMessage("Purchase confirmed. Your item is ready to use.");
          return;
        }
      }
      setMessage("Purchase unconfirmed. Check your balance and items before trying again.");
    } finally {
      setBusy(false);
    }
  }

  // Cloud mode: the server owns the kiwi balance and the owned list. Load them when the card opens.
  useEffect(() => {
    if (isLocalMode()) return;
    let active = true;
    const sentAt = Date.now();
    fetch("/api/shop")
      .then((res) => (res.ok ? (res.json() as Promise<{ kiwis: number; owned: string[] }>) : null))
      .then((body) => {
        if (active && body && useAppStore.getState().confirmedAt <= sentAt) applyShop(body);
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
    if (res.status === 409) throw new Error("Refresh ownership");
    if (res.status === 503) {
      const body = await res.json().catch(() => null);
      setMessage(
        body?.error?.code === "refresh_required"
          ? "Purchase recorded. Reload to refresh your items."
          : "The shop is unavailable. Check your items before trying again.",
      );
      return;
    }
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
    <div className="flex flex-col gap-6">
      <section className="rounded-tile text-surface bg-[linear-gradient(180deg,var(--color-forest-deep),var(--color-forest-black))] p-6 text-center">
        <Emoji name="kiwi" size={56} />
        <p className="text-lime mt-2 text-[40px] leading-[44px] font-bold tabular-nums">
          {kiwis.toLocaleString("en-IN")}
        </p>
        <p className="text-surface/80 mt-1 text-[15px]">
          Earn kiwis with every lesson, quiz and streak.
        </p>
      </section>

      {message ? (
        <p role="status" className="text-forest text-[15px]">
          {message}
        </p>
      ) : null}
      <ShopGroup title="Power-ups">
        <ShopRow
          icon="hourglass"
          name="Streak freeze"
          note={`Keeps your streak through one missed day. You hold ${streak.freezes}.`}
        >
          <ShopButton
            disabled={busy || kiwis < 100}
            onClick={() => void purchase(buyFreeze)}
            label="Buy · 100 kiwis"
          />
        </ShopRow>
        <ShopRow
          icon="green-heart"
          name="Heart refill"
          note="Hearts refill free through Review. No kiwis needed."
        >
          <span className="text-ink-3 text-[13px] font-semibold">Free</span>
        </ShopRow>
      </ShopGroup>

      <ShopGroup title="Profile frames">
        {FRAMES.filter((f) => f.itemId).map((f) => {
          const has = canUse(owned, "frame", f.id);
          const equipped = frame === f.id;
          return (
            <ShopRow
              key={f.id}
              icon={f.id === "gold" ? "sparkles" : "glowing-star"}
              name={f.label}
              note={has ? "Yes, it is yours." : `${SHOP_ITEMS[f.itemId as ShopItemId].price} kiwis`}
            >
              {equipped ? (
                <span className="text-forest text-[13px] font-semibold">Equipped</span>
              ) : has ? (
                <ShopButton onClick={() => setFrame(f.id)} label="Use" />
              ) : (
                <ShopButton
                  disabled={busy || kiwis < SHOP_ITEMS[f.itemId as ShopItemId].price}
                  onClick={() =>
                    void purchase(
                      () => buy(f.itemId as ShopItemId, f.label),
                      f.itemId as ShopItemId,
                    )
                  }
                  label={`Buy · ${SHOP_ITEMS[f.itemId as ShopItemId].price} kiwis`}
                />
              )}
            </ShopRow>
          );
        })}
      </ShopGroup>

      <ShopGroup title="Gifts">
        {GIFTS.map((g) => (
          <div
            key={g.name}
            className="border-line bg-surface flex items-center gap-3 rounded-[16px] border-[1.5px] p-4"
          >
            <Emoji name={g.icon} size={40} />
            <div className="min-w-0 flex-1">
              <p className="text-ink text-[16px] font-bold">{g.name}</p>
              <p className="text-ink-3 text-[13px]">Demo reward. Coming in the real launch.</p>
            </div>
            <button
              type="button"
              disabled
              className="rounded-pill bg-chip text-ink-3 px-3 py-1.5 text-[13px] font-semibold disabled:opacity-60"
            >
              Coming soon
            </button>
          </div>
        ))}
      </ShopGroup>
    </div>
  );
}

const GIFTS: { name: string; icon: EmojiName }[] = [
  { name: "Chai on us", icon: "hot-beverage" },
  { name: "Movie night", icon: "ticket" },
  { name: "Book voucher", icon: "open-book" },
];

function ShopGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-ink-3 text-[13px] font-semibold tracking-wide uppercase">{title}</h2>
      {children}
    </section>
  );
}

function ShopRow({
  icon,
  name,
  note,
  children,
}: {
  icon: EmojiName;
  name: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={name}
      className="rounded-card bg-surface shadow-soft flex items-center gap-3 p-4"
    >
      <Emoji name={icon} size={40} />
      <div className="min-w-0 flex-1">
        <p className="text-ink text-[16px] font-bold">{name}</p>
        <p className="text-ink-3 text-[13px] leading-5">{note}</p>
      </div>
      {children}
    </div>
  );
}

function ShopButton({
  label,
  onClick,
  disabled = false,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-pill bg-lime text-forest shrink-0 px-3.5 py-2 text-[14px] font-semibold disabled:opacity-50"
    >
      {label}
    </button>
  );
}
