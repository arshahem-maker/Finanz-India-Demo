import type { LabMarket } from "@/lib/lab/scenario";
export const labels = {
  it: {
    home: "Home",
    path: "Percorso",
    money: "I miei soldi",
    tips: "Smart Tips",
    space: "Il mio spazio",
    radar: "Radar",
  },
  in: {
    home: "Home",
    path: "Learning path",
    money: "My money",
    tips: "Smart Tips",
    space: "My space",
    radar: "Radar",
  },
};
export type Tab = keyof typeof labels.it;
export const tabs = (tips: boolean): Tab[] =>
  tips ? ["home", "path", "money", "tips", "space"] : ["home", "path", "money", "space"];
export function activeTab(value: string | null, tips: boolean): Tab {
  return [...tabs(tips), "radar" as const].find((t) => t === value) ?? "home";
}
export const examples = {
  it: {
    income: 180000,
    rent: 72000,
    bills: 16500,
    food: 32000,
    currency: "EUR",
    locale: "it-IT",
    lessons: [
      "Azioni",
      "Obbligazioni",
      "Fondi",
      "Interesse composto",
      "Rischio",
      "Diversificazione",
      "Open banking",
      "Inflazione",
      "Liquidità",
      "Budget",
    ],
  },
  in: {
    income: 3500000,
    rent: 1100000,
    bills: 250000,
    food: 650000,
    currency: "INR",
    locale: "en-IN",
    lessons: [
      "First payday",
      "Reading a payslip",
      "Rent and bills",
      "UPI safety",
      "Emergency savings",
      "Insurance basics",
      "Bank permissions",
      "Inflation",
      "Compounding",
      "Monthly budget",
    ],
  },
};
export function money(market: LabMarket, minor: number) {
  if (!Number.isSafeInteger(minor)) throw new RangeError("Invalid minor units");
  const { locale, currency } = examples[market];
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: minor % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}
