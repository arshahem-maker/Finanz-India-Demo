import type { Lesson } from "../schema";

// Bonus lesson, unlocked on /done (MASTER_PROMPT §9.2). Uses register fact F-05 and no predictions.
export const sipWhenMarketsDip: Lesson = {
  id: "sip-when-markets-dip",
  title: "📉 Your SIP survival guide",
  pathId: "sip-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "The dip is coming",
      body: "Prices may fall at some point. It is part of investing, not a sign that you chose badly. Let's plan for it now.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "chart-decreasing", text: "Why dips come, and what they look like" },
        { icon: "brain", text: "What pausing a SIP changes, and what it doesn't" },
        { icon: "calendar", text: "A plan for the bad month, written in advance" },
      ],
    },
    {
      type: "concept",
      title: "What changes in a dip",
      body: "A fixed instalment buys more units when the price is lower and fewer when it is higher. This is rupee-cost averaging. Losses remain possible and returns are uncertain.",
      glossary: "Rupee-cost averaging",
    },
    {
      type: "mythfact",
      title: "Pause or redeem?",
      myth: "Pausing future instalments automatically sells my existing units.",
      fact: "In the year to March 2026, about 6.8 crore SIPs were discontinued or completed, against 7.2 crore newly registered. Pausing instalments does not sell existing units.",
      sourceId: "F-05",
    },
    {
      type: "concept",
      title: "A plan for the bad month",
      body: "Review your expenses, emergency buffer and goals before choosing whether to continue, change or pause a contribution. Check the provider's rules and timing.",
    },
    {
      type: "quiz",
      id: "q-dip-plan",
      title: "Month 3, down 15%",
      question: "What is a sensible first step after a market fall?",
      options: [
        {
          id: "stop",
          label: "Assume pausing automatically sells all units",
          correct: false,
          feedback:
            "Pausing stops future instalments. Existing units remain invested unless you redeem them.",
        },
        {
          id: "keep",
          label: "Review your needs, emergency buffer and goals",
          correct: true,
          feedback:
            "Consider your circumstances and the risks. Pausing an instalment and redeeming units are separate decisions.",
        },
        {
          id: "double",
          label: "Double the amount to catch up",
          correct: false,
          feedback: "Only change the amount for a planned reason, not a headline.",
        },
      ],
    },
    {
      type: "summary",
      title: "Review your plan",
      takeaways: [
        "A fixed instalment buys more units when prices are lower.",
        "Pausing an instalment does not redeem existing units.",
        "Review your goals, expenses and risks before deciding.",
      ],
      nextUp: "Back to your journey",
    },
  ],
};
