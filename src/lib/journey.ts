/** The seven journey steps (MASTER_PROMPT_V2 §14). Each route is the step's first screen. */
export const JOURNEY_STEPS = [
  { step: 1, label: "Onboarding", href: "/start", match: ["/start"] },
  { step: 2, label: "Home", href: "/home", match: ["/home"] },
  { step: 3, label: "Lesson 1", href: "/lesson/welcome-to-finanz", match: ["/lesson"] },
  // Results sit at the end of a lesson. The presenter link opens Home with the streak sheet, which shows the streak.
  { step: 4, label: "Results + streak", href: "/home?streak=1", match: ["/results"] },
  { step: 5, label: "Partner offer", href: "/offer/peepal-first-sip", match: ["/offer"] },
  { step: 6, label: "Consent + partner KYC", href: "/handoff/peepal-first-sip", match: ["/handoff", "/partner"] },
  { step: 7, label: "Done", href: "/preview", match: ["/done"] },
] as const;

/** Index of the journey step that owns a pathname, or -1 when the pathname is outside the journey. */
export function currentStepIndex(pathname: string): number {
  return JOURNEY_STEPS.findIndex((s) => s.match.some((prefix) => pathname.startsWith(prefix)));
}
