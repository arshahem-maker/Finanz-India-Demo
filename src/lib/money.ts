// Money in integer rupees, formatted en-IN (MASTER_PROMPT Part 4).

const INR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** ₹1,00,000 style, rounded to whole rupees. */
export function formatINR(amount: number): string {
  return INR.format(Math.round(amount));
}

/** Words for big illustrative amounts: ₹3.7 lakh, ₹1.25 crore. Below one lakh, plain en-IN. */
export function inrWords(amount: number): string {
  const rounded = Math.round(amount);
  if (rounded >= 10_000_000) {
    return `₹${trim(rounded / 10_000_000)} crore`;
  }
  if (rounded >= 100_000) {
    return `₹${trim(rounded / 100_000)} lakh`;
  }
  return formatINR(rounded);
}

function trim(value: number): string {
  return String(Number(value.toFixed(2)));
}
