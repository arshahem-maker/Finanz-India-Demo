import type { Lesson } from "../schema";

// SIP-path lesson 4 (MASTER_PROMPT §9.2). Uses only register facts F-01, F-02 and F-09.
export const sipFnoIsNotAShortcut: Lesson = {
  id: "sip-fno-is-not-a-shortcut",
  title: "🤪 F&O is not a shortcut",
  pathId: "sip-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "The fast-money pitch",
      body: "Someone online promises quick gains from futures and options. Let's see what the data says before you believe it.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "zany-face", text: "Why fast-money pitches feel convincing" },
        { icon: "chart-decreasing", text: "What the SEBI F&O data shows" },
        { icon: "prohibited", text: "Why tips are a red flag" },
      ],
    },
    {
      type: "concept",
      title: "F&O in one card",
      body: "Futures and options (F&O) are contracts linked to the price of an asset. They use leverage, so small price moves can create large gains or large losses. They are not a savings or investing habit.",
      glossary: "F&O",
    },
    {
      type: "mythfact",
      title: "Easy money?",
      myth: "Most people who trade F&O make money.",
      fact: "SEBI's study found 87.7% of individual F&O traders made net losses in FY26.",
      sourceId: "F-01",
    },
    {
      type: "concept",
      title: "It was not a one-year blip",
      body: "A SEBI study of FY25 found about 91% of individual F&O traders lost money that year. The pattern repeats, which is why a shortcut is a red flag.",
      sourceId: "F-02",
    },
    {
      type: "concept",
      title: "Why tips are a red flag",
      body: "SEBI allows investor education. It bars regulated entities from working with unregistered people who give advice or make return claims. A tip-sharing account that promises returns is a warning sign.",
      sourceId: "F-09",
      glossary: "Finfluencer",
    },
    {
      type: "quiz",
      id: "q-fno-tip",
      title: "The tip",
      question: "A stranger promises a sure win on an F&O trade. What do you do?",
      options: [
        {
          id: "follow",
          label: "Follow the tip, the win is sure",
          correct: false,
          feedback: "No trade is a sure win. Promises of certainty are a warning sign.",
        },
        {
          id: "check",
          label: "Check whether they are SEBI registered, and walk away from promised returns",
          correct: true,
          feedback: "Right. Check registration and treat return promises as a red flag.",
        },
        {
          id: "borrow",
          label: "Borrow to take a bigger position",
          correct: false,
          feedback: "Borrowing to trade multiplies losses. Never do this.",
        },
      ],
    },
    {
      type: "summary",
      title: "Skip the shortcut",
      takeaways: [
        "Most individual F&O traders lost money in the study years.",
        "Leverage multiplies losses as well as gains.",
        "A promised return is a warning sign, not a plan.",
      ],
      nextUp: "Your first SIP checklist",
    },
  ],
};
