"use client";

import { useRef, type KeyboardEvent } from "react";

export type SegmentOption<T extends string> = { value: T; label: string };

/**
 * A single-choice segmented control. It is a radio group: one tab stop, arrow keys move and select, Home and End
 * jump to the ends. Each segment is at least 44 CSS px high, so it is usable by touch.
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number) => {
    const next = options[(index + options.length) % options.length];
    onChange(next.value);
    refs.current[options.findIndex((option) => option.value === next.value)]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      select(index + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      select(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      select(0);
    } else if (event.key === "End") {
      event.preventDefault();
      select(options.length - 1);
    }
  };

  // The checked segment is the only tab stop. If nothing matches the value, the first segment takes it.
  const stopIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="rounded-pill bg-surface-2 flex min-h-11 gap-1 p-1"
    >
      {options.map((option, index) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={index === stopIndex ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={`rounded-pill focus-visible:outline-forest min-h-11 flex-1 px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${checked ? "bg-lime text-forest" : "text-ink-500"}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
