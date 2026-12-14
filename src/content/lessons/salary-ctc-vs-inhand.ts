import type { Lesson } from "../schema";

// Salary-path lesson 1 (MASTER_PROMPT §9.2). General rules only: no slabs, no current-year amounts.
export const salaryCtcVsInhand: Lesson = {
  id: "salary-ctc-vs-inhand",
  title: "💼 CTC is not your salary",
  pathId: "salary-path",
  minutes: 4,
  cards: [
    {
      type: "intro",
      title: "What's in your offer?",
      body: "A CTC number looks big. Your monthly in-hand pay is smaller. Let's see why, so the first payslip doesn't surprise you.",
    },
    {
      type: "emojiList",
      title: "What you'll learn",
      items: [
        { icon: "briefcase", text: "What makes up a CTC offer" },
        { icon: "money-bag", text: "Where PF and tax come out before pay" },
        { icon: "light-bulb", text: "How to turn CTC into a monthly budget" },
      ],
    },
    {
      type: "concept",
      title: "CTC is a bundle",
      body: "CTC (cost to company) is the total your employer spends on you in a year. It includes basic pay, allowances, employer PF, and sometimes insurance or a bonus. Not all of it lands in your bank account each month.",
      glossary: "CTC",
    },
    {
      type: "concept",
      title: "PF takes a slice",
      body: "Employee PF is commonly 12% of basic pay plus DA. This is a general rule. Your employer often adds a matching amount, which counts in CTC but not in your monthly pay. Check your payslip for the exact figure.",
      glossary: "PF",
      sourceId: "G-02",
    },
    {
      type: "concept",
      title: "Tax comes out at source",
      body: "TDS (tax deducted at source) and professional tax may come out of your monthly pay. Slabs and rules change with each budget, so check the current year before you plan.",
      glossary: "TDS",
    },
    {
      type: "quiz",
      id: "q-ctc-inhand",
      title: "The ₹6 lakh offer",
      question: "Your offer says ₹6 lakh CTC. Your monthly in-hand pay will be…",
      options: [
        {
          id: "fifty-or-more",
          label: "₹50,000 or more",
          correct: false,
          feedback: "Not quite. Part of CTC is not paid monthly, so in-hand comes out lower.",
        },
        {
          id: "less-than-fifty",
          label: "Less than ₹50,000",
          correct: true,
          feedback: "Right. CTC includes employer PF and other parts that are not paid monthly.",
        },
        {
          id: "exactly-fifty",
          label: "Exactly ₹50,000",
          correct: false,
          feedback: "Usually not. Deductions and the non-cash parts of CTC change the figure.",
        },
      ],
    },
    {
      type: "slider",
      kind: "ctc",
      title: "CTC to monthly pay",
      body: "Move the CTC and see how much of it is paid to you each month.",
      footnote: "Illustration only. Your offer letter and payslip show the real split.",
    },
    {
      type: "concept",
      title: "Budget from in-hand",
      body: "Build your budget from the in-hand figure, not from CTC. Ask HR for a sample payslip before you sign, and ask which parts of the package are paid monthly.",
    },
    {
      type: "summary",
      title: "Know your real number",
      takeaways: [
        "CTC includes money that isn't paid to you each month.",
        "Your payslip shows what you actually get.",
        "Plan your month from in-hand pay.",
      ],
      nextUp: "Split your salary on day one",
    },
  ],
};
