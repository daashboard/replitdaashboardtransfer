import { pgTable, text, uuid, timestamp } from "drizzle-orm/pg-core";

export const disclaimerAnalysesTable = pgTable("disclaimer_analyses", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  vehicleProfileId: uuid("vehicle_profile_id").notNull(),
  disclaimerText: text("disclaimer_text").notNull(),
  analysisResult: text("analysis_result").notNull(),
  rating: text("rating"),
  citations: text("citations").array(),
  proofId: uuid("proof_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type DisclaimerAnalysis = typeof disclaimerAnalysesTable.$inferSelect;
export type InsertDisclaimerAnalyses = typeof disclaimerAnalysesTable.$inferInsert;
