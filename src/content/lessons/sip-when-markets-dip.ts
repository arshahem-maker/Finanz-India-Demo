import type { Lesson } from "../schema";

// Bonus lesson, unlocked on /done (MASTER_PROMPT §9.2). Uses register fact F-05 and no predictions.
export const sipWhenMarketsDip: Lesson = {
  id: "sip-when-markets-dip",
  title: "Your SIP survival guide",
  pathId: "sip-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "THE DIP IS COMING",
      body: "Prices will fall at some point. It is part of investing, not a sign that you chose badly. Let's plan for it now.",
    },
    {
      type: "concept",
      title: "WHY A DIP IS THE HABIT'S TEST",
      body: "A SIP buys the same amount every month. When prices fall, the same amount buys more units. That is rupee-cost averaging. It only works if the SIP keeps running.",
      glossary: "Rupee-cost averaging",
    },
    {
      type: "mythfact",
      title: "STOPPING IS THE REAL RISK",
      myth: "Stopping during a fall protects my money.",
      fact: "In March and April 2026, more SIPs in India were stopped or ended than started (AMFI data). Stopping locks in the fall.",
      sourceId: "F-05",
    },
    {
      type: "concept",
      title: "A PLAN FOR THE BAD MONTH",
      body: "Decide now: keep the SIP running, and check the emergency fund before you change anything. Changes should come from your goals, not from a headline.",
    },
    {
      type: "quiz",
      id: "q-dip-plan",
      title: "MONTH 3, DOWN 15%",
      question: "Your SIP is down 15% after three months. What do you do?",
      options: [
        {
          id: "stop",
          label: "Stop the SIP until things calm down",
          correct: false,
          feedback: "Stopping locks in the fall and skips the cheaper units.",
        },
        {
          id: "keep",
          label: "Keep it going, and check your emergency fund and goals",
          correct: true,
          feedback: "Right. The habit is the skill. Keep the plan and review your goals.",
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
      title: "KEEP THE HABIT",
      takeaways: [
        "A fall means your SIP buys more units.",
        "Stopping during a fall is the costly mistake.",
        "Change plans for your goals, not for headlines.",
      ],
      nextUp: "Back to your journey",
    },
  ],
};
