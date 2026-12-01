import { jsonb, pgTable, real, text, timestamp, uuid } from "drizzle-orm/pg-core";

export interface ExtractedQuoteDraft {
  dealershipName: string | null;
  msrp: number | null;
  dealerDiscount: number | null;
  unconditionalRebates: number | null;
  conditionalIncentives: Array<{ name: string; amount: number; eligibility: string; claimedByBuyer: false }>;
  dealerAddOns: number | null;
  documentationFee: number | null;
  taxes: number | null;
  titleAndRegistration: number | null;
  otherFees: number | null;
  quotedOutTheDoor: number | null;
  quotedApr: number | null;
  termMonths: number | null;
  evidence: Array<{ field: string; excerpt: string; confidence: number }>;
  unresolvedFields: string[];
}

export const dealRoomDocumentsTable = pgTable("deal_room_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  dealRoomId: uuid("deal_room_id").notNull(),
  dealerThreadId: uuid("dealer_thread_id"),
  objectPath: text("object_path").notNull().unique(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: real("file_size").notNull(),
  status: text("status").notNull().default("pending"),
  extraction: jsonb("extraction").$type<ExtractedQuoteDraft>(),
  extractionConfidence: real("extraction_confidence"),
  uploadExpiresAt: timestamp("upload_expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type DealRoomDocument = typeof dealRoomDocumentsTable.$inferSelect;
