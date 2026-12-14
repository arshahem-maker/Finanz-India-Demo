import { emo } from "@/lib/emo";
import { Emoji } from "./emoji";

// Lesson title with a leading manifest emoji rendered as a 3D image (MASTER_PROMPT_V2 §7.4).
export function LessonTitle({ title, className = "" }: { title: string; className?: string }) {
  const parts = emo(title);
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {parts.emoji ? <Emoji name={parts.emoji} size={24} /> : null}
      <span>{parts.text}</span>
    </span>
  );
}
