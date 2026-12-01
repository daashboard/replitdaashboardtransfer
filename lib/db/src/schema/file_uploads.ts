import { pgTable, text, uuid, timestamp, integer } from "drizzle-orm/pg-core";

export const otdQuotesTable = pgTable("otd_quotes", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleProfileId: uuid("vehicle_profile_id").notNull(),
  uploadName: text("upload_name").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileUrl: text("file_url").notNull(),
  fileSize: integer("file_size"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const preapprovalDocumentsTable = pgTable("preapproval_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleProfileId: uuid("vehicle_profile_id").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileUrl: text("file_url").notNull(),
  fileSize: integer("file_size"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const disclaimerProofsTable = pgTable("disclaimer_proofs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  vehicleProfileId: uuid("vehicle_profile_id"),
  objectPath: text("object_path").notNull().unique(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: integer("file_size").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const disclaimerProofUploadsTable = pgTable("disclaimer_proof_uploads", {
  objectPath: text("object_path").primaryKey(),
  userId: text("user_id").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: integer("file_size").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type OtdQuote = typeof otdQuotesTable.$inferSelect;
export type PreapprovalDocument = typeof preapprovalDocumentsTable.$inferSelect;
export type InsertOtdQuotes = typeof otdQuotesTable.$inferInsert;
export type InsertPreapprovalDocuments = typeof preapprovalDocumentsTable.$inferInsert;
export type DisclaimerProof = typeof disclaimerProofsTable.$inferSelect;
export type InsertDisclaimerProof = typeof disclaimerProofsTable.$inferInsert;
