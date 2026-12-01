export interface AmountLine {
  amount: unknown;
}

export interface OtdInput {
  msrp?: unknown;
  selling_price?: unknown;
  documentation_fee?: unknown;
  trade_in_credit?: unknown;
  sales_tax_rate?: unknown;
  title_fee?: unknown;
  registration_fee?: unknown;
  non_taxable_fees?: unknown;
  dealer_addons?: AmountLine[];
  other_fees?: AmountLine[];
  dealer_discounts?: AmountLine[];
  rebates?: AmountLine[];
}

export const toFiniteNumber = (value: unknown, fallback = 0): number => {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const toNonNegativeNumber = (value: unknown, fallback = 0): number =>
  Math.max(0, toFiniteNumber(value, fallback));

export const roundCurrency = (value: number): number =>
  Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;

const sumLines = (lines: AmountLine[] | undefined): number =>
  (lines ?? []).reduce((total, line) => total + toNonNegativeNumber(line.amount), 0);

export interface LoanCalculation {
  principal: number;
  apr: number;
  termMonths: number;
  monthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
  valid: boolean;
}

export function calculateLoan(
  principal: unknown,
  apr: unknown,
  termMonths: unknown,
): LoanCalculation {
  const safePrincipal = toNonNegativeNumber(principal);
  const safeApr = toNonNegativeNumber(apr);
  const safeTerm = Math.floor(toFiniteNumber(termMonths));

  if (safeTerm <= 0 || safePrincipal <= 0) {
    return {
      principal: safePrincipal,
      apr: safeApr,
      termMonths: Math.max(0, safeTerm),
      monthlyPayment: 0,
      totalPaid: 0,
      totalInterest: 0,
      valid: false,
    };
  }

  const monthlyRate = safeApr / 100 / 12;
  const rawPayment = monthlyRate === 0
    ? safePrincipal / safeTerm
    : safePrincipal * ((monthlyRate * (1 + monthlyRate) ** safeTerm) / ((1 + monthlyRate) ** safeTerm - 1));
  const monthlyPayment = roundCurrency(rawPayment);
  const totalPaid = roundCurrency(rawPayment * safeTerm);

  return {
    principal: safePrincipal,
    apr: safeApr,
    termMonths: safeTerm,
    monthlyPayment,
    totalPaid,
    totalInterest: roundCurrency(Math.max(0, totalPaid - safePrincipal)),
    valid: true,
  };
}

/** Returns the largest financed principal supported by a payment target. */
export function calculateLoanPresentValue(
  monthlyPayment: unknown,
  apr: unknown,
  termMonths: unknown,
): number {
  const payment = toNonNegativeNumber(monthlyPayment);
  const safeApr = toNonNegativeNumber(apr);
  const term = Math.floor(toFiniteNumber(termMonths));
  if (payment <= 0 || term <= 0) return 0;
  const monthlyRate = safeApr / 100 / 12;
  return roundCurrency(
    monthlyRate === 0
      ? payment * term
      : payment * ((1 - (1 + monthlyRate) ** -term) / monthlyRate),
  );
}

export interface LeaseCalculation {
  adjustedCapitalizedCost: number;
  depreciationCharge: number;
  rentCharge: number;
  preTaxMonthlyPayment: number;
  totalPreTaxPayments: number;
  valid: boolean;
}

/** Lease results intentionally exclude monthly tax, disposition fees, and excess mileage. */
export function calculateLease(
  capitalizedCost: unknown,
  residualValue: unknown,
  moneyFactor: unknown,
  termMonths: unknown,
  acquisitionFee: unknown = 0,
  capCostReduction: unknown = 0,
): LeaseCalculation {
  const capCost = toNonNegativeNumber(capitalizedCost);
  const residual = toNonNegativeNumber(residualValue);
  const factor = toNonNegativeNumber(moneyFactor);
  const term = Math.floor(toFiniteNumber(termMonths));
  const adjustedCapitalizedCost = roundCurrency(
    Math.max(0, capCost + toNonNegativeNumber(acquisitionFee) - toNonNegativeNumber(capCostReduction)),
  );
  if (capCost <= 0 || term <= 0 || residual > adjustedCapitalizedCost) {
    return {
      adjustedCapitalizedCost,
      depreciationCharge: 0,
      rentCharge: 0,
      preTaxMonthlyPayment: 0,
      totalPreTaxPayments: 0,
      valid: false,
    };
  }

  const depreciationCharge = roundCurrency((adjustedCapitalizedCost - residual) / term);
  const rentCharge = roundCurrency((adjustedCapitalizedCost + residual) * factor);
  const preTaxMonthlyPayment = roundCurrency(depreciationCharge + rentCharge);
  return {
    adjustedCapitalizedCost,
    depreciationCharge,
    rentCharge,
    preTaxMonthlyPayment,
    totalPreTaxPayments: roundCurrency(preTaxMonthlyPayment * term),
    valid: true,
  };
}

export interface OtdCalculation {
  dealerAddonsTotal: number;
  otherFeesTotal: number;
  dealerDiscountsTotal: number;
  rebatesTotal: number;
  effectiveSellingPrice: number;
  taxableSubtotal: number;
  tradeAllowance: number;
  tradeTaxCredit: number;
  netTaxableAmount: number;
  combinedTaxRate: number;
  totalSalesTax: number;
  titleRegTotal: number;
  nonTaxableFeesTotal: number;
  preTradeOutTheDoorPrice: number;
  tradePayoff: number;
  netTradeEquity: number;
  outTheDoorPrice: number;
}

/**
 * OTD convention: allowance lowers the taxable base (where allowed) and cash due.
 * A payoff is subtracted from the allowance once to arrive at net trade equity.
 * "outTheDoorPrice" is the cash due after trade equity, before any down payment.
 */
export function calculateOtd(
  input: OtdInput,
  options: { localTaxRate?: unknown; tradePayoff?: unknown } = {},
): OtdCalculation {
  const dealerAddonsTotal = sumLines(input.dealer_addons);
  const otherFeesTotal = sumLines(input.other_fees);
  const dealerDiscountsTotal = sumLines(input.dealer_discounts);
  const rebatesTotal = sumLines(input.rebates);
  const msrp = toNonNegativeNumber(input.msrp);
  const sellingPrice = toNonNegativeNumber(input.selling_price);
  const effectiveSellingPrice = roundCurrency(Math.max(
    0,
    (msrp > 0 ? msrp : sellingPrice) - dealerDiscountsTotal - rebatesTotal,
  ));
  const taxableSubtotal = roundCurrency(
    effectiveSellingPrice + dealerAddonsTotal + toNonNegativeNumber(input.documentation_fee),
  );
  const tradeAllowance = toNonNegativeNumber(input.trade_in_credit);
  const tradeTaxCredit = Math.min(tradeAllowance, taxableSubtotal);
  const netTaxableAmount = roundCurrency(taxableSubtotal - tradeTaxCredit);
  const combinedTaxRate = toNonNegativeNumber(input.sales_tax_rate) + toNonNegativeNumber(options.localTaxRate);
  const totalSalesTax = roundCurrency(netTaxableAmount * (combinedTaxRate / 100));
  const titleRegTotal = roundCurrency(
    toNonNegativeNumber(input.title_fee) + toNonNegativeNumber(input.registration_fee),
  );
  const nonTaxableFeesTotal = roundCurrency(otherFeesTotal + toNonNegativeNumber(input.non_taxable_fees));
  const preTradeOutTheDoorPrice = roundCurrency(
    taxableSubtotal + totalSalesTax + titleRegTotal + nonTaxableFeesTotal,
  );
  const tradePayoff = toNonNegativeNumber(options.tradePayoff);
  const netTradeEquity = roundCurrency(tradeAllowance - tradePayoff);
  const outTheDoorPrice = roundCurrency(Math.max(0, preTradeOutTheDoorPrice - netTradeEquity));

  return {
    dealerAddonsTotal,
    otherFeesTotal,
    dealerDiscountsTotal,
    rebatesTotal,
    effectiveSellingPrice,
    taxableSubtotal,
    tradeAllowance,
    tradeTaxCredit,
    netTaxableAmount,
    combinedTaxRate,
    totalSalesTax,
    titleRegTotal,
    nonTaxableFeesTotal,
    preTradeOutTheDoorPrice,
    tradePayoff,
    netTradeEquity,
    outTheDoorPrice,
  };
}

export function calculateAmountFinanced(
  outTheDoorPrice: unknown,
  downPayment: unknown,
): number {
  return roundCurrency(Math.max(0, toNonNegativeNumber(outTheDoorPrice) - toNonNegativeNumber(downPayment)));
}

/** Due at signing includes the first payment, so only remaining payments are added. */
export function calculateLeaseCashOutlay(
  monthlyPayment: unknown,
  termMonths: unknown,
  dueAtSigning: unknown,
): number {
  return roundCurrency(
    toNonNegativeNumber(monthlyPayment) * Math.max(0, Math.floor(toNonNegativeNumber(termMonths)) - 1) +
      toNonNegativeNumber(dueAtSigning),
  );
}