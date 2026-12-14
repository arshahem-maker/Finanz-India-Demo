import type { Lesson } from "../schema";

// Lesson 1 (MASTER_PROMPT_V2 §10.1). Mirrors the Finanz Engine lesson 1 structure, in India terms.
// Every number on the two chart cards is computed in src/lib/lesson1.ts, and tests check the copy matches.
export const welcomeToFinanz: Lesson = {
  id: "welcome-to-finanz",
  title: "Welcome to Finanz",
  pathId: "sip-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      icon: "hugging-face",
      title: "Welcome!",
      body: "Talking about money and investing can feel scary, confusing or complicated. From today, let go of those frustrating feelings.",
      callout:
        "If this is your first time in the world of personal finance, know this: with us there's nothing to fear.",
    },
    {
      type: "emojiList",
      icon: "thinking-face",
      title: "How many times have you heard:",
      items: [
        { icon: "money-bag", text: "Investing is important" },
        { icon: "light-bulb", text: "You need to learn to manage your money" },
        { icon: "crystal-ball", text: "Start thinking about your future" },
        { icon: "coin", text: "Just buy gold, beta" },
      ],
      callout:
        "However many times it was, the real problem is something else: nobody ever really helped you…",
    },
    {
      type: "concept",
      icon: "open-book",
      title: "Here's why we made these lessons",
      body: "Nobody teaches us how to manage our money. Not at school, not at work, and often not at home. Yet money touches every part of life: to get through a tough month, to live without stress, to make a dream happen.",
      sourceId: "F-10",
    },
    {
      type: "stat",
      icon: "scream",
      title: "A scary number",
      callout: "63% of Indian households know at least one market product, but only 9.5% invest.",
      sourceId: "F-03",
      body: "More than scary, it's a reason to think. Here's another one:",
      donut: { share: 9.5, label: "Invest" },
    },
    {
      type: "chart",
      kind: "lesson1-inflation",
      title: "Real problems, real solutions",
      body: "Imagine you'd started saving ₹2,000 a month 20 years ago and left it in your savings account. Today, because of inflation, that ₹4.8 lakh would really be worth about ₹3.1 lakh.",
      footnote: "Assumes 5% inflation every year. Illustrative only.",
    },
    {
      type: "chart",
      kind: "lesson1-invested",
      title: "What if we'd invested it?",
      body: "Investing the same amount at an assumed 8% a year, after 20 years you'd have about ₹11.4 lakh. See the difference? It's not just important: it's huge.",
      footnote:
        "Assumes a constant 8% a year to show how compounding works. Real returns vary and can be negative. Not a prediction.",
    },
    {
      type: "quiz",
      id: "welcome-inflation",
      title: "Test yourself",
      question: "What quietly shrinks money that sits idle for years?",
      options: [
        {
          id: "inflation",
          label: "Inflation",
          correct: true,
          feedback: "Yes. Rising prices cut what each rupee can buy.",
        },
        {
          id: "interest",
          label: "Interest",
          correct: false,
          feedback: "Interest usually adds to money, so it is not the shrinking force here.",
        },
        {
          id: "upi-fees",
          label: "UPI fees",
          correct: false,
          feedback: "UPI fees are small, and they do not erode idle savings.",
        },
        {
          id: "savings-tax",
          label: "Taxes on savings only",
          correct: false,
          feedback: "Tax can matter, but inflation affects every idle rupee.",
        },
      ],
    },
    {
      type: "complete",
      icon: "party-popper",
      title: "Congratulations, first lesson done!",
      body: "From here you'll unlock all our paths, each built to help you reach one goal. Every path is split into short lessons like this one: a chai break's worth of something useful.",
      callout:
        "Did we convince you to give us 5 minutes a day? This was just the first of many lessons that'll help you grow!",
    },
  ],
};
