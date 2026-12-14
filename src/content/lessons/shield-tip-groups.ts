import type { Lesson } from "../schema";

// Shield-path lesson 1 (MASTER_PROMPT §9.2). Pattern recognition only: no names of groups or people.
export const shieldTipGroups: Lesson = {
  id: "shield-tip-groups",
  title: "🚫 Sure-profit groups",
  pathId: "shield-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "The invite",
      body: "A message adds you to a group. Everyone is excited. Someone shows screenshots of big gains. Let's learn the pattern before you join.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "prohibited", text: "How sure-profit invitations are built" },
        { icon: "mobile-phone", text: "Why unregistered tip groups are a warning sign" },
        { icon: "check-mark-button", text: "How to check registration before you act" },
      ],
    },
    {
      type: "concept",
      title: "The pattern",
      body: "Sure profits, insider calls, urgent 'last chance' deadlines and a fee to join. These are the common signs. Genuine investing carries risk, so no honest adviser promises a fixed gain.",
      sourceId: "F-09",
    },
    {
      type: "concept",
      title: "Check registration",
      body: "Before you act on any advice, check whether the person or firm is registered with SEBI. Use SEBI's own registration lists. Unregistered advice is a warning sign, and regulated firms are not allowed to work with unregistered people who make return claims.",
      glossary: "SEBI",
      sourceId: "F-09",
    },
    {
      type: "quiz",
      id: "q-tip-group",
      title: "The sure profit",
      question:
        "A group promises a sure monthly profit and asks for a joining fee. What should you do?",
      options: [
        {
          id: "join",
          label: "Join early before the offer closes",
          correct: false,
          feedback: "Urgency is a pressure tactic. A deadline does not make a promise true.",
        },
        {
          id: "verify",
          label: "Check registration and leave the group",
          correct: true,
          feedback: "Right. A sure profit with a joining fee is a common scam pattern.",
        },
        {
          id: "send-money",
          label: "Send a small amount to test it",
          correct: false,
          feedback: "A small test is how many people lose their first money. Do not send anything.",
        },
      ],
    },
    {
      type: "summary",
      title: "Pause before you pay",
      takeaways: [
        "A sure-profit promise is a warning sign.",
        "Check SEBI registration before you act on advice.",
        "Urgency and joining fees are pressure tactics.",
      ],
      nextUp: "KYC and UPI fraud",
    },
  ],
};
