// Reviewed answers for the five suggestion questions (ADR-041). Written from the lessons and the facts register,
// checked by the compliance tests. They replace live generation for these questions: no key, no cost, no drift.

export interface ReviewedAnswer {
  answer: string;
  /** Lesson ids the answer is drawn from, most relevant first. */
  lessonIds: string[];
}

export const REVIEWED_ANSWERS: Record<string, ReviewedAnswer> = {
  "What's a SIP?": {
    answer:
      "A SIP (systematic investment plan) puts a fixed amount into a mutual fund on the same date each month, usually through UPI AutoPay or a bank mandate. It builds a habit; it does not fix a result, and the value of the units can rise or fall. Pausing future instalments does not redeem the units you already hold.",
    lessonIds: ["sip-habit-not-hype", "sip-when-markets-dip"],
  },
  "Direct vs regular plan?": {
    answer:
      "The same mutual fund can come as a direct plan or a regular plan. A regular plan usually includes a distributor commission, so its expense ratio is higher. A direct plan usually costs less each year, but you choose and track the fund yourself. A small yearly difference in cost adds up over many years.",
    lessonIds: ["sip-direct-vs-regular"],
  },
  "CTC vs in-hand?": {
    answer:
      "CTC (cost to company) is the total your employer spends on you in a year. It includes parts you do not receive each month, such as the employer's provident fund contribution. In-hand pay is what reaches your bank account after deductions such as PF and tax. Monthly plans work best from in-hand pay.",
    lessonIds: ["salary-ctc-vs-inhand"],
  },
  "How do credit scores work?": {
    answer:
      "A credit score summarises how you have handled credit: loans, cards and repayments. In India scores commonly range from 300 to 900, though the scale can differ by bureau, and higher is generally better. Paying on time and keeping card balances low both count. You can check your report with a credit bureau.",
    lessonIds: ["credit-score-basics", "credit-full-vs-minimum"],
  },
  "Is this tip group legit?": {
    answer:
      "Be careful. SEBI allows investor education, but it bars regulated entities from working with unregistered people who give advice or make return claims. A group that promises sure profits or fixed returns is a warning sign. Check whether an adviser is registered with SEBI, and never share an OTP or pay to join a group.",
    lessonIds: ["shield-tip-groups", "sip-fno-is-not-a-shortcut"],
  },
};
