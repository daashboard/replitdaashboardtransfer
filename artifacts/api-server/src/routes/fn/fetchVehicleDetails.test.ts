import { describe, expect, it } from "vitest";
import {
  buildVehicleDetailsPrompt,
  vehicleDetailsRequestSchema,
  vehicleDetailsSchema,
} from "./fetchVehicleDetails";

describe("vehicle details autofill schemas", () => {
  it("accepts an HTTPS listing URL and complete vehicle details", () => {
    expect(
      vehicleDetailsRequestSchema.parse({
        listing_url: "https://dealer.example/inventory/vehicle-123",
      }),
    ).toEqual({
      listing_url: "https://dealer.example/inventory/vehicle-123",
    });

    expect(
      vehicleDetailsSchema.parse({
        model_year: 2026,
        make: "Honda",
        model: "CR-V",
        trim: "EX-L",
        stock_number: "H123",
        vin: "7FARS6H78TE000001",
        exterior_color: "Canyon River Blue",
        interior_color: "Black",
        drivetrain: "AWD",
        transmission: "CVT",
        engine: "1.5L turbocharged four-cylinder",
        fuel_efficiency: "27 city / 31 highway MPG",
        dealership_name: "Example Honda",
        dealership_address: "100 Main Street",
        dealership_city: "Albany",
        dealership_state: "NY",
        sales_phone: "555-555-0100",
      }).make,
    ).toBe("Honda");
  });

  it("rejects unsupported URL protocols and impossible model years", () => {
    expect(
      vehicleDetailsRequestSchema.safeParse({
        listing_url: "file:///etc/passwd",
      }).success,
    ).toBe(false);

    expect(
      vehicleDetailsSchema.safeParse({
        model_year: 1800,
      }).success,
    ).toBe(false);
  });

  it("defaults omitted listing fields to null", () => {
    const details = vehicleDetailsSchema.parse({ model_year: 2024 });
    expect(details.make).toBeNull();
    expect(details.sales_phone).toBeNull();
  });

  it("normalizes common harmless AI response variations", () => {
    const details = vehicleDetailsSchema.parse({
      model_year: "2025",
      make: " Toyota ",
      trim: "Not available",
      stock_number: "",
    });

    expect(details.model_year).toBe(2025);
    expect(details.make).toBe("Toyota");
    expect(details.trim).toBeNull();
    expect(details.stock_number).toBeNull();
  });

  it("instructs extraction across varied dealer-page layouts", () => {
    const prompt = buildVehicleDetailsPrompt(
      "https://dealer.example/inventory/vehicle-123",
    );

    expect(prompt).toContain("JSON-LD");
    expect(prompt).toContain("Tabs, accordions");
    expect(prompt).toContain("same VIN or stock number");
    expect(prompt).toContain("Ignore related inventory");
    expect(prompt).toContain("sales number, not a service");
  });
});