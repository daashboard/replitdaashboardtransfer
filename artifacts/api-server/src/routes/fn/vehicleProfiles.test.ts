import type { Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";

const transactionMock = vi.hoisted(() => vi.fn());

vi.mock("@workspace/db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@workspace/db")>();
  return {
    ...actual,
    db: {
      transaction: transactionMock,
    },
  };
});

import {
  createVehicleProfileHandler,
  createVehicleProfileSchema,
  toVehicleProfileInsert,
  toVehicleProfileResponse,
} from "./vehicleProfiles";

describe("vehicle profile creation contract", () => {
  beforeEach(() => {
    transactionMock.mockReset();
  });

  it("accepts the new-profile form payload and stamps ownership on the server", () => {
    const input = createVehicleProfileSchema.parse({
      name: "2026 Toyota 4Runner",
      model_year: 2026,
      make: "Toyota",
      model: "4Runner",
      trim: null,
      vin_tracking_enabled: false,
      current_progress: 1,
    });

    const row = toVehicleProfileInsert(input, "user_123");
    expect(row).toMatchObject({
      userId: "user_123",
      name: "2026 Toyota 4Runner",
      modelYear: 2026,
      make: "Toyota",
      model: "4Runner",
    });
  });

  it("rejects client-supplied ownership", () => {
    expect(
      createVehicleProfileSchema.safeParse({
        name: "4Runner",
        user_id: "another-user",
      }).success,
    ).toBe(false);
  });

  it("returns the snake-case profile contract consumed by the dashboard", () => {
    const now = new Date("2026-09-20T21:53:00.000Z");
    const response = toVehicleProfileResponse({
      id: "3155337f-fdde-4a4c-8864-92ec1266cc5b",
      userId: "user_123",
      name: "2026 Toyota 4Runner",
      make: "Toyota",
      model: "4Runner",
      trim: null,
      modelYear: 2026,
      vin: null,
      condition: "new",
      acquisitionType: null,
      listingUrl: null,
      dealerListingUrl: null,
      imageUrl: null,
      stockNumber: null,
      engine: null,
      transmission: null,
      drivetrain: null,
      exteriorColor: null,
      interiorColor: null,
      fuelEfficiency: null,
      dealershipId: null,
      dealershipName: null,
      dealershipAddress: null,
      dealershipCity: null,
      dealershipState: null,
      salespersonName: null,
      salespersonPhone: null,
      salespersonEmail: null,
      creditScore: null,
      creditBureau: null,
      tradeInVehicle: null,
      tradeInValue: null,
      tradeInPayoff: null,
      tradeInValuationNotes: null,
      needs: null,
      wants: null,
      notes: null,
      testDriveNotes: null,
      reviewLinks: null,
      valuationLinks: null,
      currentProgress: 1,
      vinTrackingEnabled: false,
      createdAt: now,
      updatedAt: now,
    });

    expect(response).toMatchObject({
      id: "3155337f-fdde-4a4c-8864-92ec1266cc5b",
      user_id: "user_123",
      model_year: 2026,
      current_progress: 1,
      vin_tracking_enabled: false,
    });
  });

  it("only succeeds after the inserted row is read back for its owner", async () => {
    const row = {
      id: "3155337f-fdde-4a4c-8864-92ec1266cc5b",
      userId: "user_123",
      name: "2026 Toyota 4Runner",
      make: "Toyota",
      model: "4Runner",
      trim: null,
      modelYear: 2026,
      vin: null,
      condition: "new",
      acquisitionType: null,
      listingUrl: null,
      dealerListingUrl: null,
      imageUrl: null,
      stockNumber: null,
      engine: null,
      transmission: null,
      drivetrain: null,
      exteriorColor: null,
      interiorColor: null,
      fuelEfficiency: null,
      dealershipId: null,
      dealershipName: null,
      dealershipAddress: null,
      dealershipCity: null,
      dealershipState: null,
      salespersonName: null,
      salespersonPhone: null,
      salespersonEmail: null,
      creditScore: null,
      creditBureau: null,
      tradeInVehicle: null,
      tradeInValue: null,
      tradeInPayoff: null,
      tradeInValuationNotes: null,
      needs: null,
      wants: null,
      notes: null,
      testDriveNotes: null,
      reviewLinks: null,
      valuationLinks: null,
      currentProgress: 1,
      vinTrackingEnabled: false,
      createdAt: new Date("2026-09-20T21:53:00.000Z"),
      updatedAt: new Date("2026-09-20T21:53:00.000Z"),
    };
    const tx = {
      insert: vi.fn(() => ({
        values: vi.fn(() => ({
          returning: vi.fn().mockResolvedValue([row]),
        })),
      })),
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            limit: vi.fn().mockResolvedValue([row]),
          })),
        })),
      })),
    };
    transactionMock.mockImplementation(async (callback) => callback(tx));

    const req = {
      body: { name: row.name, model_year: 2026, make: "Toyota", model: "4Runner" },
      log: { error: vi.fn() },
    } as unknown as Request;
    const json = vi.fn();
    const res = {
      status: vi.fn(function (this: unknown) {
        return this;
      }),
      json,
    } as unknown as Response;

    await createVehicleProfileHandler(req, res, "user_123");

    expect(transactionMock).toHaveBeenCalledOnce();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(json).toHaveBeenCalledWith({
      profile: expect.objectContaining({
        id: row.id,
        user_id: "user_123",
        model_year: 2026,
      }),
    });
  });
});