import type { DealRoomQuote } from "@/hooks/useDealRooms";
import { calculateLoan, roundCurrency, toNonNegativeNumber } from "./finance";

export interface NormalizedQuote {
  quoteId: string;
  dealershipName: string;
  normalizedOtd: number | null;
  reportedOtd: number | null;
  financedTotal: number | null;
  monthlyPayment: number | null;
  complete: boolean;
  missingFields: string[];
  excludedIncentives: string[];
  reportedTotalDelta: number | null;
}

const requiredAmounts: Array<[keyof DealRoomQuote, string]> = [
  ["msrp", "MSRP"],
  ["dealerDiscount", "Dealer discount"],
  ["unconditionalRebates", "Unconditional rebates"],
  ["dealerAddOns", "Dealer add-ons"],
  ["documentationFee", "Documentation fee"],
  ["taxes", "Taxes"],
  ["titleAndRegistration", "Title and registration"],
  ["otherFees", "Other fees"],
];

export function normalizeDealerQuote(quote: DealRoomQuote): NormalizedQuote {
  const missingFields = requiredAmounts
    .filter(([field]) => quote[field] == null)
    .map(([, label]) => label);

  const conditionalIncentives = (quote.conditionalIncentives ?? []) as Array<{
    name: string;
    amount: number;
    eligibility: string;
    claimedByBuyer?: boolean;
  }>;
  const eligibleIncentiveTotal = conditionalIncentives.reduce(
    (sum, incentive) => sum + (incentive.claimedByBuyer ? toNonNegativeNumber(incentive.amount) : 0),
    0,
  );
  const excludedIncentives = conditionalIncentives
    .filter((incentive) => !incentive.claimedByBuyer)
    .map((incentive) => incentive.name);

  const complete = missingFields.length === 0;
  const normalizedOtd = complete
    ? roundCurrency(
        toNonNegativeNumber(quote.msrp) -
          toNonNegativeNumber(quote.dealerDiscount) -
          toNonNegativeNumber(quote.unconditionalRebates) -
          eligibleIncentiveTotal +
          toNonNegativeNumber(quote.dealerAddOns) +
          toNonNegativeNumber(quote.documentationFee) +
          toNonNegativeNumber(quote.taxes) +
          toNonNegativeNumber(quote.titleAndRegistration) +
          toNonNegativeNumber(quote.otherFees),
      )
    : null;

  const reportedOtd = quote.quotedOutTheDoor == null
    ? null
    : roundCurrency(toNonNegativeNumber(quote.quotedOutTheDoor));
  const reportedTotalDelta =
    normalizedOtd != null && reportedOtd != null
      ? roundCurrency(reportedOtd - normalizedOtd)
      : null;
  const loan = normalizedOtd != null && quote.quotedApr != null && quote.termMonths != null
    ? calculateLoan(normalizedOtd, quote.quotedApr, quote.termMonths)
    : null;

  return {
    quoteId: quote.id,
    dealershipName: quote.dealershipName,
    normalizedOtd,
    reportedOtd,
    financedTotal: loan?.valid ? loan.totalPaid : null,
    monthlyPayment: loan?.valid ? loan.monthlyPayment : null,
    complete,
    missingFields,
    excludedIncentives,
    reportedTotalDelta,
  };
}

export function rankComparableQuotes(quotes: DealRoomQuote[]): NormalizedQuote[] {
  return quotes
    .map(normalizeDealerQuote)
    .filter((quote) => quote.normalizedOtd != null)
    .sort((left, right) => left.normalizedOtd! - right.normalizedOtd!);
}
