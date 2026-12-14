import { Emoji } from "./emoji";

// "TEST YOURSELF" pill (§8.15). The only uppercase Inter, allowed by the design lint.
export function QuizPill() {
  return (
    <span className="inline-flex h-8 items-center gap-2 rounded-pill bg-quiz-pill px-3.5 text-[14px] font-semibold uppercase tracking-[0.02em] text-ink">
      <Emoji name="top-hat" size={20} />
      Test yourself
    </span>
  );
}
