import type { Lesson } from "../schema";

// Credit-path lesson 2 (MASTER_PROMPT §9.2). Interest illustration only; no card or bank names.
export const creditFullVsMinimum: Lesson = {
  id: "credit-full-vs-minimum",
  title: "⚠️ The minimum-due trap",
  pathId: "credit-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "The small payment",
      body: "Your card statement shows a minimum due. Paying only that keeps the account in good standing, but it has a cost. Here is what that costs.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "warning", text: "What the minimum due really is" },
        { icon: "chart-increasing", text: "How interest builds up on the rest" },
        { icon: "check-mark-button", text: "Why paying in full is the habit to aim for" },
      ],
    },
    {
      type: "concept",
      title: "What the minimum is",
      body: "The minimum amount due is the smallest payment that keeps the card from being marked as overdue. The rest of the balance keeps accruing interest, and that interest is often high.",
      glossary: "Minimum amount due",
    },
    {
      type: "slider",
      kind: "payoff",
      title: "The long tail",
      body: "Move the monthly payment and watch how long a ₹10,000 balance takes to clear.",
      footnote:
        "Illustration only, not a prediction. Check the interest rate on your own statement.",
    },
    {
      type: "quiz",
      id: "q-minimum-due",
      title: "Pay what?",
      question:
        "You can pay the full balance this month but choose the minimum. What is the main effect?",
      options: [
        {
          id: "no-effect",
          label: "No effect, the minimum is enough",
          correct: false,
          feedback: "The unpaid balance keeps accruing interest, so the cost grows.",
        },
        {
          id: "interest",
          label: "Interest on the unpaid balance, which adds up",
          correct: true,
          feedback: "Right. Carrying a balance is the expensive part of a card.",
        },
        {
          id: "bonus",
          label: "A better credit score, because you paid something",
          correct: false,
          feedback:
            "Paying the minimum on time protects the score, but it does not make the debt cheaper.",
        },
      ],
    },
    {
      type: "summary",
      title: "Pay in full where you can",
      takeaways: [
        "The minimum due keeps you current, but leaves interest running.",
        "Interest on a carried balance is usually the costliest part.",
        "Pay the full statement amount when you can.",
      ],
      nextUp: "Your first card",
    },
  ],
};
