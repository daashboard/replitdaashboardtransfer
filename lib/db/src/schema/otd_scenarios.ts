import { pgTable, text, uuid, timestamp, boolean, real } from "drizzle-orm/pg-core";

export const otdScenariosTable = pgTable("otd_scenarios", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleProfileId: uuid("vehicle_profile_id").notNull(),
  name: text("name").notNull().default("Quote"),
  status: text("status").notNull().default("active"),
  dealershipName: text("dealership_name"),
  dealershipCity: text("dealership_city"),
  dealershipState: text("dealership_state"),
  msrp: real("msrp"),
  sellingPrice: real("selling_price"),
  documentationFee: real("documentation_fee"),
  registrationFee: real("registration_fee"),
  titleFee: real("title_fee"),
  titleRegistration: real("title_registration"),
  salesTaxRate: real("sales_tax_rate"),
  nonTaxableFees: real("non_taxable_fees"),
  tradeInCredit: real("trade_in_credit"),
  isCounterOffer: boolean("is_counter_offer"),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type OtdScenario = typeof otdScenariosTable.$inferSelect;
export type InsertOtdScenarios = typeof otdScenariosTable.$inferInsert;
