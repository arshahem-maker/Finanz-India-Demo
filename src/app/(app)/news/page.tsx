import { DisclosureLine } from "@/components/fz";

/** /news — money news, explained (tab 4). Stub until Phase 6 adds the explainers. */
export default function NewsPage() {
  return (
    <div className="flex flex-col gap-6 px-5 pt-4">
      <h1 className="text-[28px] font-bold leading-[34px] tracking-[-0.01em] text-ink">News</h1>
      <p className="text-[15px] text-ink-3">Money news, explained. Coming soon.</p>
      <DisclosureLine />
    </div>
  );
}
