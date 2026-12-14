import { ShopCard } from "@/components/profile/shop-card";
import { DisclosureLine } from "@/components/fz";

/** /shop — kiwi shop (tab 5). Moved out of Profile (MASTER_PROMPT_V2 §9.0). */
export default function ShopPage() {
  return (
    <div className="flex flex-col gap-6 px-5 pt-4">
      <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.01em] text-ink">Shop</h1>
      <ShopCard />
      <DisclosureLine />
    </div>
  );
}
