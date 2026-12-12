// Glossary (MASTER_PROMPT §9.5). Every lesson's `glossary` term must have an entry here (checked by tests).
// Definitions are general explanations. They name no fund, provider or product.

export interface GlossaryEntry {
  term: string;
  definition: string;
}

export const GLOSSARY: readonly GlossaryEntry[] = [
  { term: "Annual fee", definition: "A yearly charge some credit cards make to keep the card open. Check the fee table before you apply." },
  { term: "Aadhaar e-KYC", definition: "An identity check done online with your Aadhaar-linked mobile number, often used when opening an investing account." },
  { term: "AMFI", definition: "The Association of Mutual Funds in India. It publishes industry data, including SIP figures." },
  { term: "CTC", definition: "Cost to company: the total your employer spends on you in a year. It includes parts that are not paid to you monthly." },
  { term: "Credit bureau", definition: "A company that keeps credit history and produces credit reports and scores for lenders." },
  { term: "Credit score", definition: "A number, usually from 300 to 900 in India, that summarises how you have handled credit. Higher is generally better." },
  { term: "Demat account", definition: "An account that holds your shares and other securities electronically." },
  { term: "Direct plan", definition: "A version of a mutual fund bought directly from the fund house, without a distributor commission. Usually a lower yearly cost." },
  { term: "DigiLocker", definition: "A government digital document service. It can share verified documents such as your PAN or Aadhaar with your consent." },
  { term: "Debt fund", definition: "A mutual fund category that invests mainly in bonds and other debt instruments." },
  { term: "EMI", definition: "Equated monthly instalment: a fixed monthly payment that repays a loan or a purchase over a set number of months." },
  { term: "Emergency fund", definition: "Money kept easy to reach for unplanned costs, usually three to six months of essential expenses." },
  { term: "Equity", definition: "Ownership in a company, such as shares. Its value can rise and fall." },
  { term: "Expense ratio", definition: "The yearly fee a mutual fund takes from its assets to run. It is shown as a percentage." },
  { term: "F&O", definition: "Futures and options: contracts linked to the price of an asset, which use leverage and can lose more than you expect." },
  { term: "FD", definition: "Fixed deposit: money locked with a bank or company for a set period at an agreed rate. Breaking it early can cost a penalty." },
  { term: "Finfluencer", definition: "A person who gives financial advice or tips online, often for a fee or for promotion. Check their SEBI registration." },
  { term: "Index fund", definition: "A mutual fund that tracks a market index rather than picking shares actively." },
  { term: "Compounding", definition: "Growth on growth: returns earn returns, so the total grows faster the longer money stays invested." },
  { term: "In-hand salary", definition: "The amount that lands in your bank account each month, after deductions such as PF and tax." },
  { term: "Inflation", definition: "The steady rise in prices over time, which reduces what a rupee can buy." },
  { term: "KYC", definition: "Know Your Customer: the identity and address checks that a bank or investment firm must complete before you open an account." },
  { term: "Liquid fund", definition: "A mutual fund category that invests in very short-term debt and is usually reachable within a day or two." },
  { term: "Minimum amount due", definition: "The smallest payment that keeps a credit card account current. The rest of the balance keeps accruing interest." },
  { term: "Mutual fund", definition: "A pooled investment that many investors share, run by a fund house, and split into units." },
  { term: "NAV", definition: "Net asset value: the price of one unit of a mutual fund on a given day, calculated from its holdings." },
  { term: "NACH mandate", definition: "An authorisation that lets a company debit your bank account on a schedule, such as for a monthly SIP." },
  { term: "Nominee", definition: "The person you name to receive your investments or account balance if something happens to you." },
  { term: "PAN", definition: "Permanent Account Number: a ten-character tax identifier issued in India, needed for most investing accounts." },
  { term: "PF", definition: "Provident fund: a retirement savings scheme where employer and employee contribute a share of basic pay plus DA." },
  { term: "RBI", definition: "The Reserve Bank of India, the country's central bank and banking regulator." },
  { term: "Rupee-cost averaging", definition: "Investing a fixed amount regularly, so a fall buys more units and a rise buys fewer." },
  { term: "Savings account", definition: "A bank account that keeps money easy to reach, usually with instant transfers and low returns." },
  { term: "Secured credit card", definition: "A credit card backed by a deposit you keep with the bank. It can help build a history when your file is thin." },
  { term: "RD",  definition: "Recurring deposit: a bank deposit where you add a fixed amount every month for a set period." },
  { term: "SEBI", definition: "The Securities and Exchange Board of India, the regulator for stock markets and investment advisers." },
  { term: "SIP", definition: "Systematic Investment Plan: a fixed amount invested into a mutual fund every month, usually by UPI AutoPay or a bank mandate." },
  { term: "TDS", definition: "Tax deducted at source: tax taken from income before it is paid to you. Rules change with each budget." },
  { term: "UPI AutoPay", definition: "A UPI feature that lets you approve recurring payments, such as a monthly SIP, in advance." },
];

export function glossaryEntry(term: string): GlossaryEntry | undefined {
  return GLOSSARY.find((entry) => entry.term === term);
}
