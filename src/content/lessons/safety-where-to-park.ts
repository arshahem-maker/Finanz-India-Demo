import type { Lesson } from "../schema";

// Safety-path lesson 2 (MASTER_PROMPT §9.2). Categories only: no product names, no rates.
export const safetyWhereToPark: Lesson = {
  id: "safety-where-to-park",
  title: "Where to keep the cushion",
  pathId: "safety-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "EASY TO REACH",
      body: "Your emergency money has one main job: be there when you need it. Let's compare the common places to keep it.",
    },
    {
      type: "concept",
      title: "SAVINGS ACCOUNT",
      body: "A savings account is the easiest to reach, usually with instant transfers. Returns are usually low. Good for the first part of the fund.",
      glossary: "Savings account",
    },
    {
      type: "concept",
      title: "FIXED DEPOSIT",
      body: "A fixed deposit locks money for a set period at an agreed rate. Breaking it early can cost you a penalty. Check the penalty before you lock money in.",
      glossary: "FD",
    },
    {
      type: "concept",
      title: "LIQUID FUNDS",
      body: "A liquid fund is a category of mutual fund that invests in very short-term debt. It can be reached within a day or two, but it is not a bank deposit and its value can move a little. Read its documents before you use it.",
      glossary: "Liquid fund",
    },
    {
      type: "quiz",
      id: "q-access-return",
      title: "THE TRADE-OFF",
      question: "For money you may need next month, what matters most?",
      options: [
        {
          id: "highest-return",
          label: "The highest possible return",
          correct: false,
          feedback: "Return matters less than access for money you may need soon.",
        },
        {
          id: "access",
          label: "Being able to reach it quickly without a big loss",
          correct: true,
          feedback: "Right. For short-notice money, access and stability come first.",
        },
        {
          id: "lock-in",
          label: "Locking it away for the best rate",
          correct: false,
          feedback: "A lock-in can make you pay a penalty exactly when you need the money.",
        },
      ],
    },
    {
      type: "summary",
      title: "MATCH PLACE TO JOB",
      takeaways: [
        "Savings accounts are the easiest to reach.",
        "Fixed deposits can carry an early-break penalty.",
        "Liquid funds are a category, not a bank deposit.",
      ],
      nextUp: "Scam shield: tip groups",
    },
  ],
};
