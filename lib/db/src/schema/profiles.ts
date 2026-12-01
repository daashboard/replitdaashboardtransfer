import { pgTable, text, uuid, timestamp, integer, real } from "drizzle-orm/pg-core";

export const profilesTable = pgTable("profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().unique(),
  fullName: text("full_name"),
  creditScore: integer("credit_score"),
  creditBureau: text("credit_bureau"),
  ttsVoice: text("tts_voice").notNull().default("alloy"),
  ttsSpeed: real("tts_speed").notNull().default(1.0),
  readTopics: text("read_topics").array().notNull().default([]),
  toolsUsed: text("tools_used").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Profile = typeof profilesTable.$inferSelect;
export type InsertProfiles = typeof profilesTable.$inferInsert;
