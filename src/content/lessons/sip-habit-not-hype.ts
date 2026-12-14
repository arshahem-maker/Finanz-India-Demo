import type { Lesson } from "../schema";

// Showcase lesson (MASTER_PROMPT §9.3). Copy is final. The slider is an illustration only.
export const sipHabitNotHype: Lesson = {
  id: "sip-habit-not-hype",
  title: "💸 SIP: the habit, not the hype",
  pathId: "sip-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "👋 READY, {name}?",
      body: "A SIP can help you make regular investments. Learn how it works, what can change, and when to review your plan.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "evergreen-tree", text: "What a SIP is, in plain words" },
        { icon: "seedling", text: "How a regular habit builds over years, with ups and downs" },
        { icon: "chart-decreasing", text: "What to think about when markets fall" },
      ],
    },
    {
      type: "concept",
      title: "What's a SIP?",
      body: "A Systematic Investment Plan puts a fixed amount into a mutual fund every month, automatically, with UPI AutoPay or a bank mandate. Same day, same amount, no drama.",
      glossary: "SIP",
    },
    {
      type: "slider",
      kind: "sip",
      title: "See the habit grow",
      body: "Move the sliders. This shows what a fixed monthly habit could look like over time.",
      footnote:
        "Illustration using an assumed constant yearly growth. Real returns vary and can be negative. Not a prediction.",
    },
    {
      type: "quiz",
      id: "q-market-falls",
      title: "Markets fall. you pause a SIP.",
      question: "What happens to units you already own?",
      options: [
        {
          id: "a",
          label: "They are automatically sold",
          correct: false,
          feedback:
            "Pausing stops future instalments. Existing units remain invested unless you redeem them.",
        },
        {
          id: "b",
          label: "They remain invested unless redeemed",
          correct: true,
          feedback:
            "Pausing future instalments does not redeem your existing units. Their value can still rise or fall.",
        },
        {
          id: "c",
          label: "Their value cannot fall",
          correct: false,
          feedback:
            "Mutual fund values can rise or fall. Returns remain uncertain whether you pause or continue.",
        },
      ],
    },
    {
      type: "mythfact",
      title: "Myth or fact",
      myth: "You need lakhs to start.",
      fact: "Some fund houses accept small monthly SIPs from first-time investors. Conditions apply.",
      sourceId: "F-06",
    },
    {
      type: "concept",
      title: "Understanding the numbers",
      body: "In the year to March 2026, about 7.2 crore SIPs were registered and 6.8 crore were discontinued or completed. These are SIP accounts, not unique people.",
      sourceId: "F-05",
    },
    {
      type: "quiz",
      id: "q-year-one",
      title: "Review your plan",
      question: "Which approach helps you make an informed decision?",
      options: [
        {
          id: "a",
          label: "Choosing based only on last year's returns",
          correct: false,
          feedback: "Past performance does not establish future returns.",
        },
        {
          id: "b",
          label: "Reviewing your needs, risks and ability to contribute",
          correct: true,
          feedback:
            "Your expenses, emergency buffer, goals and risk matter when you review your plan.",
        },
        {
          id: "c",
          label: "Assuming the market cannot fall",
          correct: false,
          feedback: "Market values can fall, and future returns are uncertain.",
        },
      ],
    },
    {
      type: "summary",
      title: "What to remember",
      takeaways: [
        "A SIP is a habit, not a hype.",
        "Existing units stay invested if instalments are paused.",
        "Check your own needs before committing money.",
      ],
      nextUp: "Direct vs regular plans",
    },
  ],
};
