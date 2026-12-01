import { pgTable, text, uuid, timestamp, real, integer, jsonb } from "drizzle-orm/pg-core";

export interface QuoteEvidence {
  field: string;
  excerpt: string;
  confidence: number;
}

export interface QuoteConditionalIncentive {
  name: string;
  amount: number;
  eligibility: string;
  claimedByBuyer?: boolean;
}

export const dealRoomQuotesTable = pgTable("deal_room_quotes", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  dealRoomId: uuid("deal_room_id").notNull(),
  dealerThreadId: uuid("dealer_thread_id"),
  dealershipName: text("dealership_name").notNull(),
  currency: text("currency").notNull().default("USD"),
  msrp: real("msrp"),
  dealerDiscount: real("dealer_discount"),
  unconditionalRebates: real("unconditional_rebates"),
  conditionalIncentives: jsonb("conditional_incentives").$type<QuoteConditionalIncentive[]>(),
  dealerAddOns: real("dealer_add_ons"),
  documentationFee: real("documentation_fee"),
  taxes: real("taxes"),
  titleAndRegistration: real("title_and_registration"),
  otherFees: real("other_fees"),
  quotedOutTheDoor: real("quoted_out_the_door"),
  quotedApr: real("quoted_apr"),
  termMonths: integer("term_months"),
  extractionConfidence: real("extraction_confidence"),
  evidence: jsonb("evidence").$type<QuoteEvidence[]>(),
  unresolvedFields: text("unresolved_fields").array(),
  sourceDocumentId: uuid("source_document_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type DealRoomQuote = typeof dealRoomQuotesTable.$inferSelect;
export type InsertDealRoomQuote = typeof dealRoomQuotesTable.$inferInsert;
