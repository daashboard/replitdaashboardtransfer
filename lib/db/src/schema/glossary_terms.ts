import { pgTable, text, uuid, timestamp } from "drizzle-orm/pg-core";

export const glossaryTermsTable = pgTable("glossary_terms", {
  id: uuid("id").primaryKey().defaultRandom(),
  term: text("term").notNull(),
  definition: text("definition").notNull(),
  category: text("category"),
  relatedTopics: text("related_topics").array(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type GlossaryTerm = typeof glossaryTermsTable.$inferSelect;
export type InsertGlossaryTerms = typeof glossaryTermsTable.$inferInsert;
