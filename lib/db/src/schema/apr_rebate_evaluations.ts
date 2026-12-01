import { pgTable, text, uuid, timestamp, real, boolean } from "drizzle-orm/pg-core";

export const aprRebateEvaluationsTable = pgTable("apr_rebate_evaluations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  price: real("price").notNull().default(0),
  downPayment: real("down_payment").notNull().default(0),
  taxRate: real("tax_rate").notNull().default(0),
  termMonths: real("term_months").notNull().default(60),
  optionALabel: text("option_a_label").notNull().default("Option A"),
  optionAApr: real("option_a_apr").notNull().default(0),
  optionARebate: real("option_a_rebate").notNull().default(0),
  optionBLabel: text("option_b_label").notNull().default("Option B"),
  optionBApr: real("option_b_apr").notNull().default(0),
  optionBRebate: real("option_b_rebate").notNull().default(0),
  taxBeforeRebate: boolean("tax_before_rebate").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type AprRebateEvaluation = typeof aprRebateEvaluationsTable.$inferSelect;
export type InsertAprRebateEvaluations = typeof aprRebateEvaluationsTable.$inferInsert;
