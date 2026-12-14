import type { Lesson } from "../schema";

// SIP-path lesson 1 (MASTER_PROMPT §9.2). Numbers are illustrations, labelled as such.
export const sipWhatIsInvesting: Lesson = {
  id: "sip-what-is-investing",
  title: "🚀 Why money should work",
  pathId: "sip-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "Let's talk about chai",
      body: "Prices rise a little every year. Let's see what that does to money that just sits in a drawer.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "money-bag", text: "Why idle money loses value to inflation" },
        { icon: "bank", text: "Saving versus investing" },
        { icon: "hourglass", text: "Why time matters more than timing" },
      ],
    },
    {
      type: "concept",
      title: "Inflation, in chai",
      body: "Illustration only: if a cup of chai costs ₹20 today and prices rise 6% a year, the same cup costs about ₹27 in five years. Your rupee buys a little less each year.",
      glossary: "Inflation",
    },
    {
      type: "concept",
      title: "Saving vs investing",
      body: "Saving keeps money safe and easy to reach. Investing puts money into assets that can grow or fall in value. Both have a place. Know which one a goal needs.",
      glossary: "Equity",
    },
    {
      type: "concept",
      title: "Time is the lever",
      body: "Longer periods give money more time to recover from falls. Short goals usually need steadier places for money. Long goals can accept more ups and downs. Risk and time go together.",
    },
    {
      type: "poll",
      id: "goal-horizon",
      title: "Your next goal",
      question: "Which goal is closest to your next five years?",
      options: [
        { id: "trip", label: "A trip in a year" },
        { id: "bike", label: "A bike in two years" },
        { id: "house", label: "A house deposit in ten years" },
        { id: "retire", label: "Retirement, decades away" },
      ],
      demoShares: [30, 25, 20, 25],
    },
    {
      type: "summary",
      title: "Money needs a job",
      takeaways: [
        "Inflation quietly reduces what cash can buy.",
        "Saving and investing do different jobs.",
        "The time you have shapes how much ups and downs you can take.",
      ],
      nextUp: "Build the habit first",
    },
  ],
};
