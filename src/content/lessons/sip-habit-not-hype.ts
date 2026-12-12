import type { Lesson } from "../schema";

// Showcase lesson (MASTER_PROMPT §9.3). Copy is final. The slider is an illustration only.
export const sipHabitNotHype: Lesson = {
  id: "sip-habit-not-hype",
  title: "SIP: the habit, not the hype",
  pathId: "sip-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "👋 READY, {name}?",
      body: "Most people don't fail at investing because they pick the wrong fund. They fail because they stop. Let's make sure you don't.",
    },
    {
      type: "concept",
      title: "WHAT'S A SIP?",
      body: "A Systematic Investment Plan puts a fixed amount into a mutual fund every month, automatically, with UPI AutoPay or a bank mandate. Same day, same amount, no drama.",
      glossary: "SIP",
    },
    {
      type: "slider",
      kind: "sip",
      title: "SEE THE HABIT GROW",
      body: "Move the sliders. This shows what a fixed monthly habit could look like over time.",
      footnote:
        "Illustration using an assumed constant yearly growth. Real returns vary and can be negative. Not a prediction.",
    },
    {
      type: "quiz",
      id: "q-market-falls",
      title: "MONTH 3. MARKETS FALL 15%. YOU…",
      question: "What do you do?",
      options: [
        {
          id: "a",
          label: "Stop the SIP until things calm down",
          correct: false,
          feedback: "Stopping locks in the fall, and you miss buying when prices are lower.",
        },
        {
          id: "b",
          label: "Keep it going",
          correct: true,
          feedback:
            "Your same ₹2,000 now buys more units because prices are lower. That's rupee-cost averaging.",
        },
        {
          id: "c",
          label: "Move to F&O to win it back fast",
          correct: false,
          feedback: "SEBI found 87.7% of individual F&O traders lost money in FY26.",
        },
      ],
    },
    {
      type: "mythfact",
      title: "MYTH OR FACT",
      myth: "You need lakhs to start.",
      fact: "Some fund houses accept small monthly SIPs from first-time investors. Conditions apply.",
      sourceId: "F-06",
    },
    {
      type: "concept",
      title: "THE REAL ENEMY: STOPPING",
      body: "In March 2026, about as many SIPs in India ended as started, by press reports of AMFI data. The habit is the skill.",
      sourceId: "F-05",
    },
    {
      type: "quiz",
      id: "q-year-one",
      title: "IN YEAR 1, WHAT MATTERS MOST?",
      question: "Pick the one that matters most.",
      options: [
        {
          id: "a",
          label: "Finding the top-performing fund",
          correct: false,
          feedback: "Past top performers often don't repeat. The habit matters more.",
        },
        {
          id: "b",
          label: "Not stopping",
          correct: true,
          feedback: "Staying consistent in the first year is what builds the habit.",
        },
        {
          id: "c",
          label: "Timing the market",
          correct: false,
          feedback: "Nobody times it reliably.",
        },
      ],
    },
    {
      type: "summary",
      title: "WHAT TO REMEMBER",
      takeaways: [
        "A SIP is a habit, not a hype.",
        "Dips are when the habit works.",
        "A small monthly amount is a real start.",
      ],
      nextUp: "Direct vs regular plans",
    },
  ],
};
