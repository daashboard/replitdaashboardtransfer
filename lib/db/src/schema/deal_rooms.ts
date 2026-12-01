import { pgTable, text, uuid, timestamp, real } from "drizzle-orm/pg-core";

export const dealRoomsTable = pgTable("deal_rooms", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  status: text("status").notNull().default("planning"),
  registrationZip: text("registration_zip"),
  financingPreference: text("financing_preference"),
  creditTier: text("credit_tier"),
  tradeInVehicle: text("trade_in_vehicle"),
  tradeInVin: text("trade_in_vin"),
  tradeInMileage: real("trade_in_mileage"),
  tradeInPayoff: real("trade_in_payoff"),
  tradeInValue: real("trade_in_value"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type DealRoom = typeof dealRoomsTable.$inferSelect;
export type InsertDealRoom = typeof dealRoomsTable.$inferInsert;
