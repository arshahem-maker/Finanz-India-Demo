import type { ReactNode } from "react";

const TONES = {
  blue: "border-sum-blue-line bg-sum-blue",
  yellow: "border-sum-yellow-line bg-sum-yellow",
  green: "border-sum-green-line bg-sum-green",
  lilac: "border-sum-lilac-line bg-sum-lilac",
} as const;

export type NumberedTone = keyof typeof TONES;

// Summary card (§8.14). Colours run blue, yellow, green, lilac in order.
export function NumberedCard({ number, tone, children }: { number: number; tone: NumberedTone; children: ReactNode }) {
  return (
    <li className={`flex items-start gap-3 rounded-[14px] border-[1.5px] p-4 ${TONES[tone]}`}>
      <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-surface text-[15px] font-bold text-ink" aria-hidden>
        {number}
      </span>
      <span className="text-[16px] font-medium leading-6 text-ink">{children}</span>
    </li>
  );
}
