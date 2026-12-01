import { describe, expect, it } from "vitest";
import { buildDealerOutreachDraft } from "./dealRoomOutreach";

describe("buildDealerOutreachDraft", () => {
  it("creates a vehicle-specific request with itemization and registration context", () => {
    const draft = buildDealerOutreachDraft(
      { registrationZip: "10001", financingPreference: "finance" },
      {
        modelYear: 2026,
        make: "Example",
        model: "Touring",
        trim: "Premium",
        vin: "VIN123",
        stockNumber: "STOCK4",
        mustHaveOptions: ["heated seats", "AWD"],
      },
      "Northside Auto",
    );

    expect(draft.subject).toContain("2026 Example Touring Premium");
    expect(draft.body).toContain("Hello Northside Auto");
    expect(draft.body).toContain("VIN: VIN123");
    expect(draft.body).toContain("Must-have options: heated seats, AWD");
    expect(draft.body).toContain("ZIP code 10001");
    expect(draft.body).toContain("APR, term, and down-payment assumptions");
    expect(draft.body).toContain("each incentive with its eligibility requirements");
  });

  it("does not expose the shopper's credit tier or target price", () => {
    const draft = buildDealerOutreachDraft(
      { registrationZip: null, financingPreference: "cash" },
      {
        modelYear: 2025,
        make: "Example",
        model: "Compact",
        trim: null,
        vin: null,
        stockNumber: null,
        mustHaveOptions: null,
      },
      "",
    );

    expect(draft.body).toContain("Hello sales team");
    expect(draft.body).not.toMatch(/credit tier|target price/i);
  });
});
