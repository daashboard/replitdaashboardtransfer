import { pgTable, text, uuid, timestamp, real } from "drizzle-orm/pg-core";

export const otdDealerAddonsTable = pgTable("otd_dealer_addons", {
  id: uuid("id").primaryKey().defaultRandom(),
  otdScenarioId: uuid("otd_scenario_id").notNull(),
  name: text("name").notNull().default(""),
  amount: real("amount"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const otdDealerDiscountsTable = pgTable("otd_dealer_discounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  otdScenarioId: uuid("otd_scenario_id").notNull(),
  name: text("name").notNull().default(""),
  amount: real("amount"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const otdRebatesTable = pgTable("otd_rebates", {
  id: uuid("id").primaryKey().defaultRandom(),
  otdScenarioId: uuid("otd_scenario_id").notNull(),
  name: text("name").notNull().default(""),
  amount: real("amount"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const otdOtherFeesTable = pgTable("otd_other_fees", {
  id: uuid("id").primaryKey().defaultRandom(),
  otdScenarioId: uuid("otd_scenario_id").notNull(),
  name: text("name").notNull().default(""),
  amount: real("amount"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type OtdDealerAddon = typeof otdDealerAddonsTable.$inferSelect;
export type OtdDealerDiscount = typeof otdDealerDiscountsTable.$inferSelect;
export type OtdRebate = typeof otdRebatesTable.$inferSelect;
export type OtdOtherFee = typeof otdOtherFeesTable.$inferSelect;
export type InsertOtdDealerAddons = typeof otdDealerAddonsTable.$inferInsert;
export type InsertOtdDealerDiscounts = typeof otdDealerDiscountsTable.$inferInsert;
export type InsertOtdRebates = typeof otdRebatesTable.$inferInsert;
export type InsertOtdOtherFees = typeof otdOtherFeesTable.$inferInsert;
