import { pgTable, text, uuid, timestamp, boolean, real } from "drizzle-orm/pg-core";

export const dealsTable = pgTable("deals", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleProfileId: uuid("vehicle_profile_id").notNull(),
  name: text("name").notNull().default("Deal"),
  status: text("status").notNull().default("active"),
  acquisitionType: text("acquisition_type").notNull().default("finance"),
  vehicleType: text("vehicle_type"),
  otdScenarioId: uuid("otd_scenario_id"),
  budgetScenarioId: uuid("budget_scenario_id"),
  useManualOtd: boolean("use_manual_otd").notNull().default(false),
  manualOtdPrice: real("manual_otd_price"),
  financeAmount: real("finance_amount"),
  financeApr: real("finance_apr"),
  financeDownPayment: real("finance_down_payment"),
  financeTermMonths: real("finance_term_months"),
  loanPreapproval: boolean("loan_preapproval"),
  loanSource: text("loan_source"),
  leaseCapitalizedCost: real("lease_capitalized_cost"),
  leaseCapCostReduction: real("lease_cap_cost_reduction"),
  leaseResidualValue: real("lease_residual_value"),
  leaseMoneyFactor: real("lease_money_factor"),
  leaseTermMonths: real("lease_term_months"),
  leaseAnnualMiles: real("lease_annual_miles"),
  leaseAcquisitionFee: real("lease_acquisition_fee"),
  leaseDueAtSigning: real("lease_due_at_signing"),
  leaseUpfrontMiles: real("lease_upfront_miles"),
  leaseUpfrontMilesCost: real("lease_upfront_miles_cost"),
  tradeInVehicle: text("trade_in_vehicle"),
  tradeInValue: real("trade_in_value"),
  calculatedMonthlyPayment: real("calculated_monthly_payment"),
  calculatedTotalCost: real("calculated_total_cost"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Deal = typeof dealsTable.$inferSelect;
export type InsertDeals = typeof dealsTable.$inferInsert;
