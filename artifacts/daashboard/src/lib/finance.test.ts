import { describe, expect, it } from "vitest";
import {
  calculateAmountFinanced,
  calculateLease,
  calculateLeaseCashOutlay,
  calculateLoan,
  calculateLoanPresentValue,
  calculateOtd,
} from "./finance";

describe("loan calculations", () => {
  it("matches the documented 5% versus 7% 60-month comparison", () => {
    const fivePercent = calculateLoan(30000, 5, 60);
    const sevenPercent = calculateLoan(30000, 7, 60);

    expect(fivePercent.monthlyPayment).toBe(566.14);
    expect(fivePercent.totalInterest).toBe(3968.22);
    expect(sevenPercent.monthlyPayment).toBe(594.04);
    expect(sevenPercent.totalInterest).toBe(5642.16);
    expect(sevenPercent.totalInterest - fivePercent.totalInterest).toBe(1673.94);
  });

  it("supports a valid 0% APR loan and its inverse", () => {
    expect(calculateLoan(24000, 0, 48)).toMatchObject({
      monthlyPayment: 500,
      totalPaid: 24000,
      totalInterest: 0,
      valid: true,
    });
    expect(calculateLoanPresentValue(500, 0, 48)).toBe(24000);
  });

  it("rejects invalid or non-finite loan inputs", () => {
    expect(calculateLoan(-1, 6, 60).valid).toBe(false);
    expect(calculateLoan(10000, 6, 0).valid).toBe(false);
    expect(calculateLoan(Number.NaN, 6, 60).valid).toBe(false);
  });
});

describe("out-the-door reconciliation", () => {
  it("uses the trade allowance once, separates tax credit and payoff, then finances the remainder", () => {
    const estimate = calculateOtd(
      {
        msrp: 30000,
        documentation_fee: 500,
        trade_in_credit: 10000,
        sales_tax_rate: 5,
        title_fee: 100,
        registration_fee: 200,
        dealer_addons: [{ amount: 1000 }],
        other_fees: [{ amount: 300 }],
      },
      { tradePayoff: 2000 },
    );

    expect(estimate.taxableSubtotal).toBe(31500);
    expect(estimate.tradeTaxCredit).toBe(10000);
    expect(estimate.totalSalesTax).toBe(1075);
    expect(estimate.preTradeOutTheDoorPrice).toBe(33175);
    expect(estimate.netTradeEquity).toBe(8000);
    expect(estimate.outTheDoorPrice).toBe(25175);
    expect(calculateAmountFinanced(estimate.outTheDoorPrice, 5000)).toBe(20175);
  });

  it("never permits rebates, trade credit, or malformed amounts to create a negative balance", () => {
    const estimate = calculateOtd({
      msrp: 10000,
      sales_tax_rate: 8,
      trade_in_credit: 90000,
      dealer_discounts: [{ amount: 20000 }],
      rebates: [{ amount: Number.NaN }],
    });
    expect(estimate.effectiveSellingPrice).toBe(0);
    expect(estimate.netTaxableAmount).toBe(0);
    expect(estimate.outTheDoorPrice).toBe(0);
  });
});

describe("lease calculations", () => {
  it("reports pre-tax payment components and rejects an impossible residual", () => {
    const lease = calculateLease(30000, 18000, 0.002, 36, 650, 1000);
    expect(lease).toMatchObject({
      adjustedCapitalizedCost: 29650,
      depreciationCharge: 323.61,
      rentCharge: 95.3,
      preTaxMonthlyPayment: 418.91,
      valid: true,
    });
    expect(calculateLease(20000, 25000, 0.002, 36).valid).toBe(false);
    expect(calculateLeaseCashOutlay(418.91, 36, 1000)).toBe(15661.85);
  });
});