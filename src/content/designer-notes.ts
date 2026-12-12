// Designer notes shown in presenter mode (MASTER_PROMPT §12). Keyed by journey step (1-7) and the engine.
// Each note is a design decision a reviewer can read beside the screen it explains.
export const DESIGNER_NOTES: Record<number | "engine", readonly string[]> = {
  1: [
    "3 taps, auto-advance, no typing: the median first-jobber decides in seconds.",
    "Income band personalises lessons and gates credit offers but is never shared — trust first.",
    "18+ gate keeps us clear of DPDP verifiable parental consent.",
  ],
  2: [
    "The journey card shows one next step — choice paralysis kills learning apps.",
    "Readiness meter turns learning into a visible path to a first SIP — this is the lead-quality signal partners pay for.",
    "Payday countdown: salary day is the highest-intent moment in a first-jobber's month.",
  ],
  3: [
    "The quiz targets the real failure mode in India: stopping SIPs (see F-05: in the year to March 2026, about 6.8 crore SIPs ended against 7.2 crore started).",
    "Illustrative growth with user-chosen assumptions — SEBI bars return claims by educators.",
    "Hearts refill through practice, never payment — Finanz India never charges users.",
  ],
  4: [
    "Shown only after the path is complete: qualified, educated leads → higher activation for partners.",
    "Equal-weight 'Not now' and a randomised compare sheet: no dark patterns.",
    "Sponsored + fee disclosure always visible, not behind a tap.",
  ],
  5: [
    "Granular, revocable consent with an audit record — DPDP-ready before the May 2027 deadline.",
    "Income and learning history never leave Finanz.",
  ],
  6: [
    "Different brand + 'leaving Finanz' interstitial: users must know who holds their PAN/Aadhaar.",
    "Every partner step is a signed postback — the same webhook a real broker would call.",
  ],
  7: [
    "Activation, not account opening, is the payout event — only ~19% of demat accounts are active.",
    "Calendar + WhatsApp nudge protect the habit, which protects partner LTV.",
  ],
  engine: [
    "This is the B2B product: when is a learner ready, and how many become activated investors? Aggregates only, no PII.",
  ],
};

export function notesForStep(step: number): readonly string[] {
  return DESIGNER_NOTES[step as keyof typeof DESIGNER_NOTES] ?? [];
}
