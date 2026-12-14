// Facts Register (MASTER_PROMPT §9.6). The only statistics lesson copy may cite.
// Every sourceId used in lessons must exist here (checked by content tests).

export interface Fact {
  id: string;
  text: string;
  source: string;
}

export const FACTS = {
  "F-01": {
    id: "F-01",
    text: "87.7% of individual F&O traders made net losses in FY26.",
    source:
      "SEBI, Trading Behaviour of Individual Traders in the Equity Derivatives Segment (FY25–FY26), Aug 2026: population table",
  },
  "F-02": {
    id: "F-02",
    text: "About 91% of individual F&O traders lost money in FY25.",
    source: "SEBI study (Jul 2025)",
  },
  "F-03": {
    id: "F-03",
    text: "63% of Indian households know at least one securities-market product, but only 9.5% invest.",
    source: "SEBI Investor Survey 2025, main report (Sep 2025)",
  },
  "F-04": {
    id: "F-04",
    text: "NSE had 13.1 crore registered investors in May 2026; about 38% of registered investors were under 30 in June 2026.",
    source: "NSE press release, 7 Jun 2026 (13.1 crore as of 31 May 2026); NSE Market Pulse, July 2026, Table 63 (37.9% under 30 at June 2026)",
  },
  "F-05": {
    id: "F-05",
    text: "In the year to March 2026, about 7.2 crore new SIPs were registered and about 6.8 crore SIPs were discontinued or completed (a ratio of about 95%).",
    source: "AMFI, mutual fund statistics for Apr 2025 to Mar 2026 (amfiindia.com)",
  },
  "F-06": {
    id: "F-06",
    text: 'Under the SEBI/AMFI small-ticket ("Chhoti") SIP framework, some fund houses accept small monthly SIPs from first-time investors. Minimum amounts and conditions vary by fund house.',
    source: "SEBI/AMFI small-ticket SIP framework",
  },
  "F-07": {
    id: "F-07",
    text: "10.02 crore SIP accounts contributed in August 2026; monthly SIP inflows were ₹32,297 crore.",
    source: "AMFI (Aug 2026)",
  },
  "F-08": {
    id: "F-08",
    text: "India had about 23.8 crore demat accounts in August 2026.",
    source: "NSDL, August 2026 statistics workbook (4.67 crore) and CDSL, August 2026 statistics (19.10 crore)",
  },
  "F-09": {
    id: "F-09",
    text: "SEBI bars regulated entities from working with unregistered people who give advice or make return claims.",
    source: "SEBI circulars Oct 2024 and Jan 2025",
  },
  "F-10": {
    id: "F-10",
    text: 'RBI Financial Literacy Week 2026 theme: "KYC – Your First Step to Safe Banking".',
    source: "RBI press release, Feb 2026",
  },
  "F-11": {
    id: "F-11",
    text: "India's DPDP Rules were notified in Nov 2025; core obligations apply from 13 May 2027.",
    source: "MeitY / PIB",
  },
  "F-12": {
    id: "F-12",
    text: "In EPFO payroll data from June 2026, about 59% of new members were aged 18–25.",
    source: "EPFO payroll data via Business Today (13 Jun 2026)",
  },
  "F-13": {
    id: "F-13",
    text: "India had about 958 million active internet users in 2025.",
    source: "IAMAI–Kantar Internet in India 2025",
  },
  "F-14": {
    id: "F-14",
    text: "The RBI inflation target is 4%, with a tolerance band from 2% to 6%. The Government renewed the target on 25 Mar 2026 for five years, to 31 Mar 2031.",
    source: "RBI, Monetary Policy overview (rbi.org.in); Government of India Gazette notification, 25 Mar 2026",
  },
  "F-15": {
    id: "F-15",
    text: "The employees' provident fund (EPF) interest rate for 2025-26 is 8.25%. The Central Board of Trustees recommended it on 2 Mar 2026; the Finance Ministry ratified it in June 2026.",
    source: "PIB press release, 2 Mar 2026 (239th CBT meeting); The Hindu, 18 Jun 2026",
  },
  "F-16": {
    id: "F-16",
    text: "UPI processed about 2,472 crore transactions in November 2026.",
    source: "NPCI, UPI product statistics (November 2026: 24,715 million volume)",
  },
  "G-01": {
    id: "G-01",
    text: "Credit scores in India typically range from 300 to 900.",
    source: "General knowledge. Verify with your credit bureau.",
  },
  "G-02": {
    id: "G-02",
    text: "Employee PF contribution is commonly 12% of basic pay plus DA.",
    source: "General knowledge. Check your payslip.",
  },
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof FACTS;

export function getFact(id: string): Fact | undefined {
  return (FACTS as Record<string, Fact>)[id];
}
