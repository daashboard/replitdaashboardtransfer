import { pgTable, text, uuid, timestamp, boolean } from "drizzle-orm/pg-core";

export const budgetChecklistItemsTable = pgTable("budget_checklist_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  itemKey: text("item_key").notNull(),
  isCompleted: boolean("is_completed").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type BudgetChecklistItem = typeof budgetChecklistItemsTable.$inferSelect;
export type InsertBudgetChecklistItems = typeof budgetChecklistItemsTable.$inferInsert;
