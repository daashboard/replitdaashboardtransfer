import { pgTable, text, uuid, timestamp, real } from "drizzle-orm/pg-core";

export const purchasesTable = pgTable("purchases", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  stripeSessionId: text("stripe_session_id").notNull().unique(),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  productName: text("product_name").notNull().default("Daashboard Access"),
  amountPaid: real("amount_paid").notNull(),
  currency: text("currency").notNull().default("usd"),
  status: text("status").notNull().default("completed"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Purchase = typeof purchasesTable.$inferSelect;
export type InsertPurchases = typeof purchasesTable.$inferInsert;
