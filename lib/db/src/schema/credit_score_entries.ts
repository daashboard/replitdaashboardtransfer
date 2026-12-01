import { pgTable, text, uuid, timestamp, integer } from "drizzle-orm/pg-core";

export const creditScoreEntriesTable = pgTable("credit_score_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  score: integer("score").notNull(),
  bureau: text("bureau"),
  note: text("note"),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type CreditScoreEntry = typeof creditScoreEntriesTable.$inferSelect;
export type InsertCreditScoreEntries = typeof creditScoreEntriesTable.$inferInsert;
