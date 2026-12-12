import type { Lesson } from "../schema";

// Credit-path lesson 2 (MASTER_PROMPT §9.2). Interest illustration only; no card or bank names.
export const creditFullVsMinimum: Lesson = {
  id: "credit-full-vs-minimum",
  title: "The minimum-due trap",
  pathId: "credit-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "THE SMALL PAYMENT",
      body: "Your card statement shows a minimum due. Paying only that keeps the account in good standing, but it has a cost. Let's see what.",
    },
    {
      type: "concept",
      title: "WHAT THE MINIMUM IS",
      body: "The minimum amount due is the smallest payment that keeps the card from being marked as overdue. The rest of the balance keeps accruing interest, and that interest is often high.",
      glossary: "Minimum amount due",
    },
    {
      type: "concept",
      title: "ILLUSTRATION: THE LONG TAIL",
      body: "Illustration only, not a prediction. A balance of ₹10,000 that is paid down slowly, with interest added each month, can take a long time to clear and cost a lot more than the original purchase. Check the interest rate on your statement.",
    },
    {
      type: "quiz",
      id: "q-minimum-due",
      title: "PAY WHAT?",
      question: "You can pay the full balance this month but choose the minimum. What is the main effect?",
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
          feedback: "Paying the minimum on time protects the score, but it does not make the debt cheaper.",
        },
      ],
    },
    {
      type: "summary",
      title: "PAY IN FULL WHERE YOU CAN",
      takeaways: [
        "The minimum due keeps you current, but leaves interest running.",
        "Interest on a carried balance is usually the costliest part.",
        "Pay the full statement amount when you can.",
      ],
      nextUp: "Your first card",
    },
  ],
};
