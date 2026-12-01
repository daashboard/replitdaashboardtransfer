import type { Request, Response } from "express";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import {
  db,
  vehicleProfilesTable,
  type InsertVehicleProfile,
  type VehicleProfile,
} from "@workspace/db";

const optionalText = z.string().trim().max(2_000).nullable().optional();
const optionalNumber = z.number().finite().nullable().optional();

export const createVehicleProfileSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    condition: z.enum(["new", "pre-owned"]).nullable().optional(),
    acquisition_type: z.enum(["lease", "finance", "cash"]).nullable().optional(),
    model_year: z.number().int().min(1886).max(2100).nullable().optional(),
    make: optionalText,
    model: optionalText,
    trim: optionalText,
    stock_number: optionalText,
    vin: z.string().trim().max(32).nullable().optional(),
    wants: optionalText,
    needs: optionalText,
    dealership_name: optionalText,
    dealership_address: optionalText,
    dealership_city: optionalText,
    dealership_state: optionalText,
    salesperson_name: optionalText,
    salesperson_phone: optionalText,
    salesperson_email: optionalText,
    trade_in_vehicle: optionalText,
    trade_in_value: optionalNumber,
    trade_in_valuation_notes: optionalText,
    trade_in_payoff: optionalNumber,
    valuation_links: z.array(z.string().trim().max(2_048)).max(25).nullable().optional(),
    review_links: z.array(z.string().trim().max(2_048)).max(25).nullable().optional(),
    notes: optionalText,
    test_drive_notes: optionalText,
    image_url: optionalText,
    current_progress: z.number().int().min(0).max(100).nullable().optional(),
    credit_score: z.number().int().min(300).max(850).nullable().optional(),
    credit_bureau: optionalText,
    vin_tracking_enabled: z.boolean().optional(),
    dealership_id: z.string().uuid().nullable().optional(),
    dealer_listing_url: optionalText,
    exterior_color: optionalText,
    interior_color: optionalText,
    drivetrain: optionalText,
    transmission: optionalText,
    engine: optionalText,
    fuel_efficiency: optionalText,
  })
  .strict();

type CreateVehicleProfileInput = z.infer<typeof createVehicleProfileSchema>;

export function toVehicleProfileInsert(
  input: CreateVehicleProfileInput,
  userId: string,
): InsertVehicleProfile {
  return {
    userId,
    name: input.name,
    condition: input.condition,
    acquisitionType: input.acquisition_type,
    modelYear: input.model_year,
    make: input.make,
    model: input.model,
    trim: input.trim,
    stockNumber: input.stock_number,
    vin: input.vin,
    wants: input.wants,
    needs: input.needs,
    dealershipName: input.dealership_name,
    dealershipAddress: input.dealership_address,
    dealershipCity: input.dealership_city,
    dealershipState: input.dealership_state,
    salespersonName: input.salesperson_name,
    salespersonPhone: input.salesperson_phone,
    salespersonEmail: input.salesperson_email,
    tradeInVehicle: input.trade_in_vehicle,
    tradeInValue: input.trade_in_value,
    tradeInValuationNotes: input.trade_in_valuation_notes,
    tradeInPayoff: input.trade_in_payoff,
    valuationLinks: input.valuation_links,
    reviewLinks: input.review_links,
    notes: input.notes,
    testDriveNotes: input.test_drive_notes,
    imageUrl: input.image_url,
    currentProgress: input.current_progress,
    creditScore: input.credit_score,
    creditBureau: input.credit_bureau,
    vinTrackingEnabled: input.vin_tracking_enabled,
    dealershipId: input.dealership_id,
    dealerListingUrl: input.dealer_listing_url,
    exteriorColor: input.exterior_color,
    interiorColor: input.interior_color,
    drivetrain: input.drivetrain,
    transmission: input.transmission,
    engine: input.engine,
    fuelEfficiency: input.fuel_efficiency,
  };
}

export function toVehicleProfileResponse(profile: VehicleProfile) {
  return {
    id: profile.id,
    user_id: profile.userId,
    name: profile.name,
    make: profile.make,
    model: profile.model,
    trim: profile.trim,
    model_year: profile.modelYear,
    vin: profile.vin,
    condition: profile.condition,
    acquisition_type: profile.acquisitionType,
    listing_url: profile.listingUrl,
    dealer_listing_url: profile.dealerListingUrl,
    image_url: profile.imageUrl,
    stock_number: profile.stockNumber,
    engine: profile.engine,
    transmission: profile.transmission,
    drivetrain: profile.drivetrain,
    exterior_color: profile.exteriorColor,
    interior_color: profile.interiorColor,
    fuel_efficiency: profile.fuelEfficiency,
    dealership_id: profile.dealershipId,
    dealership_name: profile.dealershipName,
    dealership_address: profile.dealershipAddress,
    dealership_city: profile.dealershipCity,
    dealership_state: profile.dealershipState,
    salesperson_name: profile.salespersonName,
    salesperson_phone: profile.salespersonPhone,
    salesperson_email: profile.salespersonEmail,
    credit_score: profile.creditScore,
    credit_bureau: profile.creditBureau,
    trade_in_vehicle: profile.tradeInVehicle,
    trade_in_value: profile.tradeInValue,
    trade_in_payoff: profile.tradeInPayoff,
    trade_in_valuation_notes: profile.tradeInValuationNotes,
    needs: profile.needs,
    wants: profile.wants,
    notes: profile.notes,
    test_drive_notes: profile.testDriveNotes,
    review_links: profile.reviewLinks,
    valuation_links: profile.valuationLinks,
    current_progress: profile.currentProgress,
    vin_tracking_enabled: profile.vinTrackingEnabled,
    created_at: profile.createdAt,
    updated_at: profile.updatedAt,
  };
}

export async function createVehicleProfileHandler(
  req: Request,
  res: Response,
  userId: string,
) {
  const parsed = createVehicleProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid vehicle profile.",
    });
  }

  try {
    const confirmed = await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(vehicleProfilesTable)
        .values(toVehicleProfileInsert(parsed.data, userId))
        .returning();
      if (!inserted) throw new Error("Vehicle profile insert returned no record");

      const [readBack] = await tx
        .select()
        .from(vehicleProfilesTable)
        .where(
          and(
            eq(vehicleProfilesTable.id, inserted.id),
            eq(vehicleProfilesTable.userId, userId),
          ),
        )
        .limit(1);
      if (!readBack) throw new Error("Vehicle profile could not be verified after insert");
      return readBack;
    });

    return res.status(201).json({ profile: toVehicleProfileResponse(confirmed) });
  } catch (error) {
    req.log.error({ error, userId }, "vehicle profile creation failed");
    return res.status(500).json({
      error: "The vehicle profile could not be saved. Please try again.",
    });
  }
}