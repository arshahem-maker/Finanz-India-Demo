"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";

export type QuizState = "idle" | "selected" | "correct" | "wrong";

const STATE: Record<QuizState, string> = {
  idle: "border-[1.5px] border-line-strong bg-surface",
  selected: "border-2 border-forest bg-selected",
  correct: "border-2 border-good bg-lime-tint",
  wrong: "border-2 border-bad bg-[#fdecec] animate-[quiz-shake_240ms_ease-in-out]",
};

// One answer (§8.16). Renders as a radio inside a QuizGroup.
export function QuizOption({
  state,
  checked,
  onSelect,
  children,
  tabIndex,
  buttonRef,
  onKeyDown,
}: {
  state: QuizState;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
  tabIndex: number;
  buttonRef?: (el: HTMLButtonElement | null) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      tabIndex={tabIndex}
      ref={buttonRef}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={`flex min-h-14 w-full items-center justify-center rounded-[16px] px-[18px] py-3.5 text-center text-[16px] font-semibold text-ink ${STATE[state]}`}
    >
      {children}
    </button>
  );
}

// Radio group with arrow-key movement (§8.16). The parent owns selection.
export function QuizGroup({
  label,
  options,
  selected,
  onSelect,
  states,
}: {
  label: string;
  options: { id: string; text: string }[];
  selected: string | null;
  onSelect: (id: string) => void;
  states: Record<string, QuizState>;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (from: number, delta: number) => {
    const to = (from + delta + options.length) % options.length;
    refs.current[to]?.focus();
    onSelect(options[to].id);
  };
  const focusIndex = Math.max(0, options.findIndex((o) => o.id === selected));
  return (
    <div role="radiogroup" aria-label={label} className="flex w-full flex-col gap-3">
      {options.map((o, i) => (
        <QuizOption
          key={o.id}
          state={states[o.id] ?? (selected === o.id ? "selected" : "idle")}
          checked={selected === o.id}
          tabIndex={i === focusIndex ? 0 : -1}
          buttonRef={(el) => {
            refs.current[i] = el;
          }}
          onSelect={() => onSelect(o.id)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowRight") {
              e.preventDefault();
              move(i, 1);
            } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
              e.preventDefault();
              move(i, -1);
            }
          }}
        >
          {o.text}
        </QuizOption>
      ))}
    </div>
  );
}
