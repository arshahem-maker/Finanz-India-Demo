import type { Lesson } from "../schema";

// Salary-path lesson 2 (MASTER_PROMPT §9.2). The interactive splitter is an open item: this lesson
// uses a checklist of the four buckets until the splitter card exists.
export const salaryDaySplit: Lesson = {
  id: "salary-day-split",
  title: "💸 Split it on day one",
  pathId: "salary-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "Payday is here",
      body: "Your salary lands. Before the UPI apps and food delivery start, decide where each rupee goes.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "money-with-wings", text: "Where your salary goes on payday" },
        { icon: "calendar", text: "Why the split is decided before the month starts" },
        { icon: "money-bag", text: "What is left after the essentials, and what to do with it" },
      ],
    },
    {
      type: "concept",
      title: "A starter split",
      body: "A common starter split for a first job has four buckets: needs (rent, food, travel, bills), family support, saving and investing, and wants. The percentages are a starting point, not a rule. Adjust them to your rent and city.",
    },
    {
      type: "splitter",
      title: "Split your pay",
      body: "Start from the India starter split, then move the buckets to fit your rent and city. They always add up to 100%.",
      footnote: "Illustration only. The percentages are a starting point, not a rule.",
    },
    {
      type: "poll",
      id: "salary-eats-first",
      title: "What eats salary first?",
      question: "Which bucket usually runs out first for you?",
      options: [
        { id: "rent", label: "Rent" },
        { id: "food-delivery", label: "Food delivery" },
        { id: "travel", label: "Travel" },
        { id: "wants", label: "Wants" },
      ],
      demoShares: [35, 25, 20, 20],
    },
    {
      type: "mythfact",
      title: "Invest what's left?",
      myth: "Invest whatever is left at the end of the month.",
      fact: "Some people set money aside on payday, before they spend. A fixed amount builds the habit, even when it starts small.",
    },
    {
      type: "summary",
      title: "Decide before the month",
      takeaways: [
        "Decide the split before the month starts.",
        "Some people invest on payday rather than at month end.",
        "Adjust the percentages to your rent and city.",
      ],
      nextUp: "Watch out for EMI traps",
    },
  ],
};
