import type { LabMarket } from "@/lib/lab/scenario";
import { after } from "./feed-model";
export type Instalment = {
  id: string;
  principal: number | null;
  bps: number | null;
  months: number;
  payment: number;
  due: string;
};
export function debtSample(m: LabMarket, day: string, high = false) {
  const it = m === "it";
  const amounts = it ? [220, 180, 120, high ? 320 : 90] : [4800, 3600, 2400, high ? 6000 : 1600];
  const income = it ? (high ? 200000 : 197000) : 4000000;
  const rows = amounts.map((payment, i): Instalment => {
    const months = [18, 10, 8, 6][i],
      bps = [750, 0, 550, null][i];
    const rate = bps === null ? null : bps / 120000;
    return {
      id: "D" + (i + 1),
      principal:
        rate === null
          ? null
          : Math.round(100 * payment * (rate ? (1 - (1 + rate) ** -months) / rate : months)),
      bps,
      months,
      payment: payment * 100,
      due: after(day, 3 + i * 5),
    };
  });
  return { income, rows };
}
export function debt(rows: Instalment[], income: number | null) {
  const unique = Array.from(new Map(rows.map((r) => [r.id, r])).values());
  const total = unique.reduce((n, r) => n + r.payment, 0);
  const known = income !== null && Number.isSafeInteger(income) && income > 0;
  return {
    total,
    rows: unique,
    ratio: known ? (100 * total) / income : null,
    above: known ? total * 100 > 40 * income : null,
  };
}
export type Loan = { principal: number; bps: number; months: number };
export function mortgage(m: LabMarket): Loan {
  const rate = 0.03 / 12;
  return m === "it"
    ? { principal: Math.round((74200 * (1 - (1 + rate) ** -120)) / rate), bps: 300, months: 120 }
    : { principal: 250000000, bps: 850, months: 180 };
}
export function amortize({ principal, bps, months }: Loan) {
  if (
    ![principal, bps, months].every(Number.isSafeInteger) ||
    principal < 1 ||
    principal > 1e10 ||
    bps < 0 ||
    bps > 5000 ||
    months < 1 ||
    months > 480
  )
    return null;
  const r = bps / 120000;
  const payment = Math.round(bps ? (principal * r) / (1 - (1 + r) ** -months) : principal / months);
  let balance = principal,
    total = 0;
  for (let i = 1; i <= months; i++) {
    const due = balance + Math.round(balance * r);
    const paid = i === months ? due : Math.min(due, payment);
    total += paid;
    balance = due - paid;
  }
  return { payment, total, interest: total - principal };
}
export function refinance(old: Loan, bps: number, months: number, fees: number | null) {
  const current = amortize(old),
    offer = amortize({ ...old, bps, months });
  if (
    !current ||
    !offer ||
    (fees !== null && (!Number.isSafeInteger(fees) || fees < 0 || fees > 1e10))
  )
    return null;
  return {
    current,
    offer,
    monthly: current.payment - offer.payment,
    delta: fees === null ? null : current.total - offer.total - fees,
  };
}
export function retirement(
  own: number,
  employer: number | null,
  charge: number | null,
  years: number,
) {
  if (
    employer === null ||
    charge === null ||
    ![own, employer, charge, years].every(Number.isSafeInteger) ||
    Math.min(own, employer, charge) < 0 ||
    own + employer > 1e9 ||
    charge > 500 ||
    years < 1 ||
    years > 50
  )
    return null;
  const contribution = own + employer;
  // End-of-year deposits, fees on opening assets after illustrative growth.
  function future(bps: number, cost: number) {
    let value = 0;
    for (let y = 0; y < years; y++) {
      const gross = value + Math.round((value * bps) / 10000);
      value = gross - Math.round((gross * cost) / 10000) + contribution;
    }
    return value;
  }
  const low = future(100, charge),
    high = future(500, charge);
  return { low, high, drag: future(500, 0) - high, paid: (own + employer) * years };
}
export function season(day: string) {
  return day < "2026-01-01" ? "before" : day <= "2026-09-30" ? "review" : "closed";
}
export const routes = ["bills", "tax", "insurance", "debt", "loans", "pension"] as const;
export type Module = (typeof routes)[number];
export const followUps = [
  [
    ["Verifica costi fissi", "Check fixed fees"],
    ["Controlla consumi", "Review usage"],
    ["Mantieni e monitora", "Keep monitoring"],
  ],
  [
    ["Verifica trattenute", "Check withholding"],
    ["Conserva i documenti", "Keep records"],
    ["Verifica dati mancanti", "Check missing entries"],
  ],
  [
    ["Confronta franchigie", "Compare deductibles"],
    ["Rivedi esclusioni", "Review exclusions"],
    ["Controlla i massimali", "Check limits"],
  ],
  [
    ["Controlla scadenze", "Check due dates"],
    ["Controlla la riserva", "Review your buffer"],
    ["Ricontrolla al prossimo reddito", "Review next payday"],
  ],
  [
    ["Includi costi di cambio", "Include switching costs"],
    ["Confronta la durata", "Check remaining term"],
    ["Mantieni e monitora", "Keep monitoring"],
  ],
  [
    ["Verifica costi annuali", "Check annual fees"],
    ["Verifica contributi", "Check contributions"],
    ["Controlla quota azienda", "Check employer component"],
  ],
] as const;
export function followUp(module: Module, result: number, m: LabMarket) {
  return followUps[routes.indexOf(module)][result][m === "it" ? 0 : 1];
}
