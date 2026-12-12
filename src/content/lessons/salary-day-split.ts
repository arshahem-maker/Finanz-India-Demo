import type { Lesson } from "../schema";

// Salary-path lesson 2 (MASTER_PROMPT §9.2). The interactive splitter is an open item: this lesson
// uses a checklist of the four buckets until the splitter card exists.
export const salaryDaySplit: Lesson = {
  id: "salary-day-split",
  title: "Split it on day one",
  pathId: "salary-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "PAYDAY IS HERE",
      body: "Your salary lands. Before the UPI apps and food delivery start, decide where each rupee goes.",
    },
    {
      type: "concept",
      title: "A STARTER SPLIT",
      body: "A common starter split for a first job has four buckets: needs (rent, food, travel, bills), family support, saving and investing, and wants. The percentages are a starting point, not a rule. Adjust them to your rent and city.",
    },
    {
      type: "checklist",
      id: "split-buckets",
      title: "YOUR FOUR BUCKETS",
      items: [
        { id: "needs", label: "Needs: rent, food, travel, bills" },
        { id: "family", label: "Family support, if you have it" },
        { id: "invest", label: "Saving and investing: first, not last" },
        { id: "wants", label: "Wants: the rest, within a limit you set" },
      ],
    },
    {
      type: "poll",
      id: "salary-eats-first",
      title: "WHAT EATS SALARY FIRST?",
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
      title: "INVEST WHAT'S LEFT?",
      myth: "Invest whatever is left at the end of the month.",
      fact: "Invest first, then spend what's left. A fixed amount on payday builds the habit, even when it starts small.",
    },
    {
      type: "summary",
      title: "DECIDE BEFORE THE MONTH",
      takeaways: [
        "Decide the split before the month starts.",
        "Invest on payday, not at month end.",
        "Adjust the percentages to your rent and city.",
      ],
      nextUp: "Watch out for EMI traps",
    },
  ],
};
