import type { Lesson } from "../schema";

// Credit-path lesson 1 (MASTER_PROMPT §9.2). General knowledge only (G-01); check your bureau report.
export const creditScoreBasics: Lesson = {
  id: "credit-score-basics",
  title: "Credit score from day one",
  pathId: "credit-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "THE NUMBER NOBODY TOLD YOU ABOUT",
      body: "Lenders check a three-digit number before they lend to you. Let's learn what it is, and what moves it.",
    },
    {
      type: "concept",
      title: "WHAT A CREDIT SCORE IS",
      body: "A credit score summarises how you have handled credit: loans, cards and repayments. In India it typically ranges from 300 to 900. Higher is generally better. Check your report with a credit bureau.",
      glossary: "Credit score",
      sourceId: "G-01",
    },
    {
      type: "concept",
      title: "WHAT MOVES IT",
      body: "Paying on time is the biggest factor. Using a small share of your credit limit helps. Many new applications in a short time can lower it. A long, clean history helps over time.",
      glossary: "Credit bureau",
    },
    {
      type: "quiz",
      id: "q-score-move",
      title: "WHAT HELPS?",
      question: "Which habit most helps your credit score?",
      options: [
        {
          id: "late",
          label: "Paying one bill late, if you pay the rest on time",
          correct: false,
          feedback: "Late payments are recorded and can hurt the score for a long time.",
        },
        {
          id: "on-time",
          label: "Paying every bill and card statement on time",
          correct: true,
          feedback: "Right. On-time payment is the strongest habit for a healthy score.",
        },
        {
          id: "max-out",
          label: "Using the full credit limit every month",
          correct: false,
          feedback: "High usage of the limit can signal stress and lower the score.",
        },
      ],
    },
    {
      type: "summary",
      title: "BUILD IT SLOWLY",
      takeaways: [
        "A credit score usually runs from 300 to 900.",
        "On-time payment matters most.",
        "Check your own report, and correct errors.",
      ],
      nextUp: "The minimum-due trap",
    },
  ],
};
