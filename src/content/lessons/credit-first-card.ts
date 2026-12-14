import type { Lesson } from "../schema";

// Credit-path lesson 3 (MASTER_PROMPT §9.2). Ends with the card offer, shown to eligible users only.
export const creditFirstCard: Lesson = {
  id: "credit-first-card",
  title: "💳 Your first card",
  pathId: "credit-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "A first card, done right",
      body: "A first card can build a credit history. It can also become an expensive habit. Let's pick it carefully.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        {
          icon: "credit-card",
          text: "What a credit card is, and how it differs from a debit card",
        },
        { icon: "warning", text: "The fees that catch people out" },
        { icon: "check-mark-button", text: "What to check before you apply" },
      ],
    },
    {
      type: "concept",
      title: "Fees to check",
      body: "Some cards have no joining or annual fee. Others charge a yearly fee, sometimes waived above a spending target. Read the fee table before you apply, not after.",
      glossary: "Annual fee",
    },
    {
      type: "concept",
      title: "Secured cards",
      body: "A secured card is backed by a deposit you keep with the bank, such as an FD. It can help when your file is thin. The deposit is locked while the card is open, so check the terms.",
      glossary: "Secured credit card",
    },
    {
      type: "checklist",
      id: "card-checklist",
      title: "Before you apply",
      items: [
        { id: "fee-table", label: "Read the full fee table" },
        { id: "interest", label: "Check the interest rate on unpaid balances" },
        { id: "limit", label: "Set a spending limit you can pay in full" },
        { id: "autopay", label: "Set a reminder or autopay for the full statement" },
      ],
    },
    {
      type: "summary",
      title: "A card is a tool",
      takeaways: [
        "Check the fee table before you apply.",
        "A secured card can help build a history.",
        "Pay the full statement and keep spending within your limit.",
      ],
      nextUp: "See a card offer (eligible users only)",
    },
  ],
};
