"use client";

import { FzButton } from "./button";
import { BottomSheet } from "./bottom-sheet";

// Shown after "Check" (§8.17). Correct: lime tint and a Continue button. Wrong: red tint and "Got it".
export function FeedbackSheet({
  open,
  correct,
  explanation,
  onContinue,
}: {
  open: boolean;
  correct: boolean;
  explanation: string;
  onContinue: () => void;
}) {
  return (
    <BottomSheet open={open} onClose={onContinue} title={correct ? "Shabaash! 🎉" : "Not quite"}>
      <p className="mb-5 text-[16px] leading-6 text-ink-2">{explanation}</p>
      <FzButton variant={correct ? "primary" : "dark"} onClick={onContinue} className="w-full">
        {correct ? "Continue" : "Got it"}
      </FzButton>
    </BottomSheet>
  );
}
