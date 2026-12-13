/** The seven journey steps (MASTER_PROMPT §1.2). Each route is the step's first screen. */
export const JOURNEY_STEPS = [
  { step: 1, label: "Onboarding", href: "/start", match: "/start" },
  { step: 2, label: "Home", href: "/home", match: "/home" },
  { step: 3, label: "First lesson", href: "/lesson/sip-what-is-investing", match: "/lesson" },
  { step: 4, label: "Partner offer", href: "/offer/peepal-first-sip", match: "/offer" },
  { step: 5, label: "Consent handoff", href: "/handoff/peepal-first-sip", match: "/handoff" },
  {
    step: 6,
    label: "Partner preview (starts walkthrough)",
    href: "/preview",
    match: "/partner",
  },
  { step: 7, label: "Receipt preview (starts walkthrough)", href: "/preview", match: "/done" },
] as const;

/** Index of the journey step that owns a pathname, or -1 when the pathname is outside the journey. */
export function currentStepIndex(pathname: string): number {
  return JOURNEY_STEPS.findIndex((s) => pathname.startsWith(s.match));
}
