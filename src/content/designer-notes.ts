// Presenter notes describe the local prototype and identify assumptions explicitly.
export const DESIGNER_NOTES: Record<number | "engine", readonly string[]> = {
  1: ["Two questions set a starting path. The preview is available without a profile.", "The adult confirmation is used for the fictional referral gate."],
  2: ["The next lesson and progress follow the selected learning path.", "The learner can switch paths without changing the original goal."],
  3: ["The lesson explains that pausing instalments does not redeem existing units.", "The growth illustration uses assumptions and cannot predict returns.", "A learner can continue even when hearts are empty."],
  4: ["The offer and provider are fictional. A real relationship and fee would require approval.", "Declining the example leaves the learning journey available."],
  5: ["The demo creates a reference after an explicit action. No profile details are sent to a partner.", "The private receipt explains the simulation and its data flow."],
  6: ["No real identity verification, bank transfer, signature or investment occurs.", "The simulated acknowledgement and status updates use signed events in cloud mode."],
  7: ["The timeline describes simulated events. It does not establish a real account or revenue.", "A calendar download is an optional demonstration and does not prove a reminder fired."],
  engine: ["The dashboard separates illustrative simulation, forecast and unclassified demo activity. Counts do not demonstrate customer traction or partner receipts."],
};
export function notesForStep(step: number): readonly string[] { return DESIGNER_NOTES[step as keyof typeof DESIGNER_NOTES] ?? []; }
