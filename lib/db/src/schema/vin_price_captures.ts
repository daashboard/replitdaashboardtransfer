import { pgTable, text, uuid, timestamp, real, boolean, jsonb } from "drizzle-orm/pg-core";

export const vinPriceCapturesTable = pgTable("vin_price_captures", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleProfileId: uuid("vehicle_profile_id").notNull(),
  vin: text("vin").notNull(),
  msrp: real("msrp"),
  sellingPrice: real("selling_price"),
  discountsTotal: real("discounts_total"),
  rebatesTotal: real("rebates_total"),
  priceBreakdown: jsonb("price_breakdown"),
  disclaimerText: text("disclaimer_text"),
  listingUrl: text("listing_url"),
  isListed: boolean("is_listed").notNull().default(true),
  capturedAt: timestamp("captured_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type VinPriceCapture = typeof vinPriceCapturesTable.$inferSelect;
export type InsertVinPriceCaptures = typeof vinPriceCapturesTable.$inferInsert;
