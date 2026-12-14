import type { Lesson } from "../schema";

// Safety-path lesson 1 (MASTER_PROMPT §9.2). The calculator is shown as worked examples, labelled illustrative.
export const safetyEmergencyFund: Lesson = {
  id: "safety-emergency-fund",
  title: "💰 Your emergency fund",
  pathId: "safety-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "The bad month",
      body: "A phone breaks. A family member needs help. A job pauses. Let's build the money that absorbs those shocks, before you invest a rupee.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "money-bag", text: "What an emergency fund is for" },
        { icon: "calendar", text: "How many months of costs to aim for" },
        { icon: "bank", text: "Where the cushion can sit safely" },
      ],
    },
    {
      type: "concept",
      title: "What an emergency fund is",
      body: "An emergency fund is money kept easy to reach for unplanned costs. It stops you from breaking an investment or taking a costly loan when something goes wrong.",
      glossary: "Emergency fund",
    },
    {
      type: "concept",
      title: "How much?",
      body: "A common rule is three to six months of essential expenses: rent, food, travel, bills and EMIs. Start with three months. Add more if your income is irregular or you support others.",
    },
    {
      type: "concept",
      title: "Worked example",
      body: "Illustration only. If essentials cost ₹30,000 a month, three months is ₹90,000 and six months is ₹1,80,000. Start with the first target, then build towards the second.",
    },
    {
      type: "slider",
      kind: "emergency",
      title: "How many months?",
      body: "Set your essentials and your savings. See how many months you are covered.",
      footnote: "Illustration only. Aim for three to six months, more if your income is irregular.",
    },
    {
      type: "quiz",
      id: "q-emergency-first",
      title: "Which first?",
      question: "You have spare money this month. What comes first?",
      options: [
        {
          id: "invest-all",
          label: "Invest all of it and keep no cash reserve",
          correct: false,
          feedback:
            "If you need the money in an emergency, a fall at that moment can force a loss.",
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
      title: "Build the cushion",
      takeaways: [
        "An emergency fund covers unplanned costs.",
        "Aim for three to six months of essentials.",
        "Build it before you invest.",
      ],
      nextUp: "Where to keep it",
    },
  ],
};
