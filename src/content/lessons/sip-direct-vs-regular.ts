import type { Lesson } from "../schema";

// SIP-path lesson 3 (MASTER_PROMPT §9.2). Names no fund or plan provider. The comparison slider is an
// open item; this lesson points learners to the SIP slider from the habit lesson instead.
export const sipDirectVsRegular: Lesson = {
  id: "sip-direct-vs-regular",
  title: "Direct vs regular: the yearly cost",
  pathId: "sip-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "THE SMALL PERCENT",
      body: "Funds charge a yearly cost called the expense ratio. It looks tiny. Over many years, it adds up.",
    },
    {
      type: "concept",
      title: "WHAT THE EXPENSE RATIO IS",
      body: "The expense ratio is the yearly fee a fund takes from its assets to run. It is shown as a percentage. It is taken before you see the growth, so it reduces what you keep.",
      glossary: "Expense ratio",
    },
    {
      type: "concept",
      title: "DIRECT AND REGULAR PLANS",
      body: "The same fund can come in a direct plan or a regular plan. Regular plans usually include a distributor commission, so their expense ratio is higher. Direct plans usually cost less, but you choose the fund yourself.",
      glossary: "Direct plan",
    },
    {
      type: "slider",
      kind: "expense",
      title: "SEE THE GAP GROW",
      body: "Same amount, same growth before costs. Only the yearly fee changes. Move the years and watch the gap.",
      footnote: "Illustration using an assumed constant growth. Real returns vary and can be negative. Not a prediction.",
    },
    {
      type: "quiz",
      id: "q-expense-ratio",
      title: "CHECK THE FEE",
      question: "Two plans of the same fund differ only in yearly cost. Which one leaves you more over 20 years?",
      options: [
        {
          id: "higher-cost",
          label: "The one with the higher yearly cost",
          correct: false,
          feedback: "A higher yearly cost takes more from your growth every year.",
        },
        {
          id: "lower-cost",
          label: "The one with the lower yearly cost",
          correct: true,
          feedback: "Right. A lower yearly cost keeps more of the growth in your account.",
        },
        {
          id: "same",
          label: "They always end up the same",
          correct: false,
          feedback: "Only if the costs are equal. The yearly difference compounds over time.",
        },
      ],
    },
    {
      type: "summary",
      title: "READ THE FEE LINE",
      takeaways: [
        "The expense ratio is a yearly fee, shown as a percentage.",
        "The same fund can cost less in a direct plan.",
        "Small yearly differences add up over long periods.",
      ],
      nextUp: "Why F&O is not a shortcut",
    },
  ],
};
