import type { Lesson } from "../schema";

// Safety-path lesson 1 (MASTER_PROMPT §9.2). The calculator is shown as worked examples, labelled illustrative.
export const safetyEmergencyFund: Lesson = {
  id: "safety-emergency-fund",
  title: "Your emergency fund",
  pathId: "safety-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "THE BAD MONTH",
      body: "A phone breaks. A family member needs help. A job pauses. Let's build the money that absorbs those shocks, before you invest a rupee.",
    },
    {
      type: "concept",
      title: "WHAT AN EMERGENCY FUND IS",
      body: "An emergency fund is money kept easy to reach for unplanned costs. It stops you from breaking an investment or taking a costly loan when something goes wrong.",
      glossary: "Emergency fund",
    },
    {
      type: "concept",
      title: "HOW MUCH?",
      body: "A common rule is three to six months of essential expenses: rent, food, travel, bills and EMIs. Start with three months. Add more if your income is irregular or you support others.",
    },
    {
      type: "concept",
      title: "WORKED EXAMPLE",
      body: "Illustration only. If essentials cost ₹30,000 a month, three months is ₹90,000 and six months is ₹1,80,000. Start with the first target, then build towards the second.",
    },
    {
      type: "slider",
      kind: "emergency",
      title: "HOW MANY MONTHS?",
      body: "Set your essentials and your savings. See how many months you are covered.",
      footnote: "Illustration only. Aim for three to six months, more if your income is irregular.",
    },
    {
      type: "quiz",
      id: "q-emergency-first",
      title: "WHICH FIRST?",
      question: "You have spare money this month. What comes first?",
      options: [
        {
          id: "invest-all",
          label: "Invest all of it, the market always comes back",
          correct: false,
          feedback: "If you need the money in an emergency, a fall at that moment can force a loss.",
        },
        {
          id: "fund-first",
          label: "Build the emergency fund to the first target, then invest",
          correct: true,
          feedback: "Right. Cash for shocks first, so investments are not sold at a bad time.",
        },
        {
          id: "spend-it",
          label: "Spend it, there is no need for a fund",
          correct: false,
          feedback: "Without a fund, the next shock often becomes debt.",
        },
      ],
    },
    {
      type: "summary",
      title: "BUILD THE CUSHION",
      takeaways: [
        "An emergency fund covers unplanned costs.",
        "Aim for three to six months of essentials.",
        "Build it before you invest.",
      ],
      nextUp: "Where to keep it",
    },
  ],
};
