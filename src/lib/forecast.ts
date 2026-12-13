/** Planning assumptions only. They are not observed user, partner or payout data. */
export interface ForecastInputs {
  initialNew: [number, number, number]; growth: number; retention: number;
  sponsorStart: number; sponsorUnits: number; sponsorPrice: number;
  referralStart: number; payout: number; payableRate: number;
  monthlyCost: number; variableCost: number; reviewCost: number; reversalRate: number;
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
    const sponsor = month >= input.sponsorStart ? input.sponsorUnits * input.sponsorPrice : 0;
    const payable = month >= input.referralStart ? newUsers * .4 * .25 * .18 * .6 * input.payableRate : 0;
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
