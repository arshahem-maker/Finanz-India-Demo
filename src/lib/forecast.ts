/** Planning assumptions only. They are not observed user, partner or payout data. */
export interface ForecastInputs {
  initialNew: [number, number, number]; growth: number; retention: number;
  sponsorStart: number; sponsorUnits: number; sponsorPrice: number;
  referralStart: number; payout: number; payableRate: number;
  monthlyCost: number; variableCost: number; reviewCost: number; reversalRate: number;
  /** Each stream can be switched off independently. Absent means on. */
  streams?: { sponsor: boolean; referral: boolean };
}
export const FORECAST_SCENARIOS: Record<"downside" | "base" | "upside", ForecastInputs> = {
  downside: { initialNew: [100, 400, 1000], growth: 0, retention: .15, sponsorStart: 13, sponsorUnits: 0, sponsorPrice: 50000, referralStart: 13, payout: 800, payableRate: .4, monthlyCost: 250000, variableCost: 5, reviewCost: 75000, reversalRate: 0 },
  base: { initialNew: [300, 1200, 4932], growth: .05, retention: .25, sponsorStart: 5, sponsorUnits: 1, sponsorPrice: 50000, referralStart: 7, payout: 800, payableRate: .4, monthlyCost: 200000, variableCost: 3, reviewCost: 75000, reversalRate: 0 },
  upside: { initialNew: [500, 2500, 11460], growth: .1, retention: .4, sponsorStart: 4, sponsorUnits: 2, sponsorPrice: 65000, referralStart: 6, payout: 1000, payableRate: .5, monthlyCost: 200000, variableCost: 2, reviewCost: 75000, reversalRate: 0 },
};

/** A 30-day settlement lag. Retained people are never assumed newly monetisable. */
export function forecast(input: ForecastInputs) {
  let previousActive = 0, previousNew = 0, previousEarned = 0, cash = 0, cumulativeNet = 0;
  return Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    const newUsers = index < 3 ? input.initialNew[index] : previousNew * (1 + input.growth);
    const active = newUsers + previousActive * input.retention;
    const sponsorOn = input.streams?.sponsor !== false;
    const referralOn = input.streams?.referral !== false;
    const sponsor = sponsorOn && month >= input.sponsorStart ? input.sponsorUnits * input.sponsorPrice : 0;
    const payable = referralOn && month >= input.referralStart ? newUsers * .4 * .25 * .18 * .6 * input.payableRate : 0;
    const grossReferral = payable * input.payout;
    const reversal = grossReferral * input.reversalRate;
    const earned = sponsor + grossReferral - reversal;
    const costs = input.monthlyCost + input.variableCost * active + (month === 1 ? input.reviewCost : 0);
    const net = earned - costs;
    const receipts = previousEarned;
    cash += receipts - costs;
    cumulativeNet += net;
    previousActive = active; previousNew = newUsers; previousEarned = earned;
    return { month, newUsers, active, sponsor, payable, grossReferral, reversal, earned, receipts, costs, net, cash, cumulativeNet };
  });
}

export function acquisition(networks: number, reach: number, visit: number, complete: number, partners: number, partnerReach: number, partnerVisit: number, partnerComplete: number, overlap: number) {
  return (networks * reach * visit * complete + partners * partnerReach * partnerVisit * partnerComplete) * (1 - overlap);
}

/** Planning summary. Never forces a break-even: when no month is positive, the result says so. */
export function summarizeForecast(rows: ReturnType<typeof forecast>) {
  const totalCosts = rows.reduce((sum, r) => sum + r.costs, 0);
  const totalPayable = rows.reduce((sum, r) => sum + r.payable, 0);
  const deepestCash = Math.min(0, ...rows.map((r) => r.cash));
  const firstPositive = rows.find((r) => r.net > 0)?.month ?? null;
  return {
    m12Net: rows[rows.length - 1].net,
    cumulativeNet: rows[rows.length - 1].cumulativeNet,
    fundingNeed: -deepestCash,
    firstPositiveMonth: firstPositive,
    breakEven: firstPositive === null ? "none" : `month ${firstPositive}`,
    costPerPaidActivation: totalPayable > 0 ? Math.round(totalCosts / totalPayable) : null,
  };
}

/** Day-90 product metric against a target, with zero paid spend shown beside the assumed labour cost. */
export function acquisitionSummary(mau: number, targetMau = 10000, labourInr = 112000) {
  return {
    mau,
    targetMau,
    gap: mau - targetMau,
    meetsTarget: mau >= targetMau,
    paidSpendInr: 0,
    labourInr,
    costPerActiveInr: mau > 0 ? Math.round((labourInr / mau) * 100) / 100 : null,
  };
}
