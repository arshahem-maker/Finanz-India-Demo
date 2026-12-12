/** Short vibration for correct answers and success. No-op where unsupported or under reduced motion. */
export function haptic(ms = 8): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  navigator.vibrate?.(ms);
}
