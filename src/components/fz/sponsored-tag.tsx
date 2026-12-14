// Outline pill marking partner content (§8.24). Every partner item carries it.
export function SponsoredTag({ text = "Sponsored · Demo partner" }: { text?: string }) {
  return (
    <span className="inline-flex h-6 items-center rounded-pill border border-ink-3 px-2.5 text-[12px] font-semibold text-ink-3">
      {text}
    </span>
  );
}
