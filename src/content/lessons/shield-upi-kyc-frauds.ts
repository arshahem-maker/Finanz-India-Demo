import type { Lesson } from "../schema";

// Shield-path lesson 2 (MASTER_PROMPT §9.2). Ties to the RBI Financial Literacy Week 2026 theme (F-10).
export const shieldUpiKycFrauds: Lesson = {
  id: "shield-upi-kyc-frauds",
  title: "📱 Fake KYC and UPI fraud",
  pathId: "shield-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "The urgent message",
      body: "A text says your bank account will be blocked today unless you update your KYC. Let's check it before you tap anything.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "mobile-phone", text: "How fake KYC messages are built" },
        { icon: "prohibited", text: "What never to share, even with a caller" },
        { icon: "bank", text: "Using official channels only" },
      ],
    },
    {
      type: "concept",
      title: "KYC is your first step",
      body: "The RBI's 2026 Financial Literacy Week theme was 'KYC: Your First Step to Safe Banking'. Real KYC updates happen through your bank's official app or branch, not through a link in a message.",
      glossary: "KYC",
      sourceId: "F-10",
    },
    {
      type: "concept",
      title: "Never share these",
      body: "Never share your OTP, UPI PIN or card details, even with someone who sounds official. Banks and apps never ask for them. Anyone who asks is a fraudster.",
    },
    {
      type: "concept",
      title: "When in doubt",
      body: "Close the message. Call the number on your bank's official website or the back of your card, not the number in the message. Report suspicious messages to your bank at once.",
    },
    {
      type: "quiz",
      id: "q-kyc-link",
      title: "The link",
      question:
        "A message asks you to update KYC through a link and enter your UPI PIN. What do you do?",
      options: [
        {
          id: "tap",
          label: "Tap the link and follow the steps",
          correct: false,
          feedback: "Never enter a UPI PIN for a KYC update. This is a common fraud pattern.",
        },
        {
          id: "official",
          label: "Close it, and use only your bank's official app or branch",
          correct: true,
          feedback: "Right. Official channels only, and never share a PIN or OTP.",
        },
        {
          id: "reply",
          label: "Reply with the details they ask for, to be safe",
          correct: false,
          feedback: "Replying gives fraudsters what they need. Do not share anything.",
        },
      ],
    },
    {
      type: "summary",
      title: "Official channels only",
      takeaways: [
        "Real KYC updates use official bank channels.",
        "Never share an OTP or UPI PIN.",
        "Call the number on the official website, not the one in the message.",
      ],
      nextUp: "Your SIP survival guide",
    },
  ],
};
