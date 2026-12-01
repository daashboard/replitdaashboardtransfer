import { pgTable, text, uuid, timestamp, real } from "drizzle-orm/pg-core";

export const budgetScenariosTable = pgTable("budget_scenarios", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  vehicleProfileId: uuid("vehicle_profile_id"),
  name: text("name").notNull(),
  monthlyIncome: real("monthly_income"),
  maxMonthlyPayment: real("max_monthly_payment"),
  maxVehiclePrice: real("max_vehicle_price"),
  downPayment: real("down_payment"),
  interestRate: real("interest_rate"),
  loanTermMonths: real("loan_term_months"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type BudgetScenario = typeof budgetScenariosTable.$inferSelect;
export type InsertBudgetScenarios = typeof budgetScenariosTable.$inferInsert;
