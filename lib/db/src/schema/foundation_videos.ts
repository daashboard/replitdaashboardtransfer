import { pgTable, text, uuid, timestamp, integer } from "drizzle-orm/pg-core";

export const foundationVideosTable = pgTable("foundation_videos", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  tiktokUrl: text("tiktok_url").notNull(),
  category: text("category").notNull(),
  transcript: text("transcript"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type FoundationVideo = typeof foundationVideosTable.$inferSelect;
export type InsertFoundationVideos = typeof foundationVideosTable.$inferInsert;
