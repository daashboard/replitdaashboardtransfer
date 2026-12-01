import { pgTable, text, uuid, timestamp, integer } from "drizzle-orm/pg-core";

export const creditScoreDocumentsTable = pgTable("credit_score_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleProfileId: uuid("vehicle_profile_id").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileUrl: text("file_url").notNull(),
  fileSize: integer("file_size"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type CreditScoreDocument = typeof creditScoreDocumentsTable.$inferSelect;
export type InsertCreditScoreDocuments = typeof creditScoreDocumentsTable.$inferInsert;
