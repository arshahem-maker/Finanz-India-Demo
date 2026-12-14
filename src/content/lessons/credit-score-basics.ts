import type { Lesson } from "../schema";

// Credit-path lesson 1 (MASTER_PROMPT §9.2). General knowledge only (G-01); check your bureau report.
export const creditScoreBasics: Lesson = {
  id: "credit-score-basics",
  title: "📈 Credit score from day one",
  pathId: "credit-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "The number nobody told you about",
      body: "Lenders check a three-digit number before they lend to you. Let's learn what it is, and what moves it.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "chart-increasing", text: "What a credit score is, and the 300 to 900 range" },
        { icon: "hourglass", text: "What moves it, and how slowly it changes" },
        { icon: "check-mark-button", text: "What helps build it over time" },
      ],
    },
    {
      type: "concept",
      title: "What a credit score is",
      body: "A credit score summarises how you have handled credit: loans, cards and repayments. In India it typically ranges from 300 to 900. Higher is generally better. Check your report with a credit bureau.",
      glossary: "Credit score",
      sourceId: "G-01",
    },
    {
      type: "concept",
      title: "What moves it",
      body: "Paying on time is the biggest factor. Using a small share of your credit limit helps. Many new applications in a short time can lower it. A long, clean history helps over time.",
      glossary: "Credit bureau",
    },
    {
      type: "quiz",
      id: "q-score-move",
      title: "What helps?",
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
      title: "Build it slowly",
      takeaways: [
        "A credit score usually runs from 300 to 900.",
        "On-time payment matters most.",
        "Check your own report, and correct errors.",
      ],
      nextUp: "The minimum-due trap",
    },
  ],
};
