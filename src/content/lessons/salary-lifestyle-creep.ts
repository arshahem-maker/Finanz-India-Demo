import type { Lesson } from "../schema";

// Salary-path lesson 3 (MASTER_PROMPT §9.2). Numbers are illustrative and labelled as such.
export const salaryLifestyleCreep: Lesson = {
  id: "salary-lifestyle-creep",
  title: "🛍️ The EMI trap",
  pathId: "salary-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "The new-phone moment",
      body: "A phone on EMI looks affordable this month. Let's check what it costs over time, and what saving would do instead.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "shopping-bags", text: "What an EMI really costs" },
        { icon: "warning", text: "What a 'no-cost' EMI does and does not mean" },
        { icon: "check-mark-button", text: "What to check before you swipe" },
      ],
    },
    {
      type: "concept",
      title: "EMI is a price tag",
      body: "An EMI spreads the price over months, and it usually adds interest or fees. The total you pay can be more than the cash price. Compare the total, not the monthly amount.",
      glossary: "EMI",
    },
    {
      type: "concept",
      title: "'no-cost' explained",
      body: "A no-cost EMI usually means no separate interest line is shown. The cost can sit in the price or in the offer's terms. Compare the cash price with the total you will pay.",
    },
    {
      type: "concept",
      title: "Illustration: save or swipe",
      body: "Illustration only, not a prediction. Saving ₹5,000 a month for 4 months gives ₹20,000 with no interest. Paying ₹5,000 a month on an EMI with interest can cost more than ₹20,000 in total.",
    },
    {
      type: "quiz",
      id: "q-emi-total",
      title: "The real price",
      question: "A ₹20,000 phone on a 4-month plan with interest costs you…",
      options: [
        {
          id: "exactly-20k",
          label: "Exactly ₹20,000",
          correct: false,
          feedback: "Only if there is no interest or fee. Check the total before you accept.",
        },
        {
          id: "more-than-20k",
          label: "More than ₹20,000, if there is interest or fees",
          correct: true,
          feedback: "Right. Interest and fees push the total above the cash price.",
        },
        {
          id: "less-than-20k",
          label: "Less than ₹20,000",
          correct: false,
          feedback: "A plan doesn't lower the price. Check the total amount payable.",
        },
      ],
    },
    {
      type: "checklist",
      id: "before-emi",
      title: "Before you swipe",
      items: [
        { id: "total", label: "Compare the cash price with the total payable" },
        { id: "fee-line", label: "Check the interest and fee lines" },
        { id: "save-first", label: "Ask: could I save for this in the same months?" },
        { id: "need-or-want", label: "Is it a need, or a want?" },
      ],
    },
    {
      type: "summary",
      title: "Compare the total",
      takeaways: [
        "Compare totals, not monthly amounts.",
        "A savings plan of the same length can avoid interest.",
        "Wants are fine when they fit your split.",
      ],
      nextUp: "Build your safety net",
    },
  ],
};
