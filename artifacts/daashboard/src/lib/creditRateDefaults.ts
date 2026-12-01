// Rough national-average new-car APR by credit-score tier.
// Used only as a starting default — users can override on any form.
export function defaultAprForCreditScore(score: number | null | undefined): number {
  if (!score) return 6.0;
  if (score >= 780) return 5.25;
  if (score >= 740) return 5.5;
  if (score >= 670) return 7.0;
  if (score >= 580) return 10.5;
  return 14.0;
}
