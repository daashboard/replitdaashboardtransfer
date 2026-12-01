import { describe, expect, it } from "vitest";
import type { DealRoomQuote } from "@/hooks/useDealRooms";
import { normalizeDealerQuote, rankComparableQuotes } from "./dealRoomMath";

const quote = (overrides: Partial<DealRoomQuote> = {}): DealRoomQuote => ({
  id: "quote-1",
  userId: "user-1",
  dealRoomId: "room-1",
  dealerThreadId: null,
  dealershipName: "Northside Auto",
  currency: "USD",
  msrp: 42000,
  dealerDiscount: 2500,
  unconditionalRebates: 1000,
  conditionalIncentives: [
    { name: "Military", amount: 500, eligibility: "Military eligibility required", claimedByBuyer: false },
  ],
  dealerAddOns: 800,
  documentationFee: 500,
  taxes: 2500,
  titleAndRegistration: 200,
  otherFees: 0,
  quotedOutTheDoor: 42300,
  quotedApr: null,
  termMonths: null,
  extractionConfidence: 1,
  evidence: [],
  unresolvedFields: [],
  sourceDocumentId: null,
  ...overrides,
});

describe("Deal Room quote comparison", () => {
  it("excludes conditional incentives unless the buyer confirms eligibility", () => {
    expect(normalizeDealerQuote(quote()).normalizedOtd).toBe(42500);
    expect(normalizeDealerQuote(quote({
      conditionalIncentives: [
        { name: "Military", amount: 500, eligibility: "Military eligibility required", claimedByBuyer: true },
      ],
    })).normalizedOtd).toBe(42000);
  });

  it("does not rank quotes missing required line items", () => {
    const incomplete = normalizeDealerQuote(quote({ taxes: null }));
    expect(incomplete.normalizedOtd).toBeNull();
    expect(incomplete.missingFields).toContain("Taxes");
    expect(rankComparableQuotes([quote({ taxes: null }), quote()])).toHaveLength(1);
  });

  it("keeps the dealer-reported total visible and flags a mismatch", () => {
    const normalized = normalizeDealerQuote(quote());
    expect(normalized.reportedOtd).toBe(42300);
    expect(normalized.reportedTotalDelta).toBe(-200);
  });
});
