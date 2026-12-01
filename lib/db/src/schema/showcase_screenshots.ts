import { pgTable, text, uuid, timestamp, boolean, integer } from "drizzle-orm/pg-core";

export const showcaseScreenshotsTable = pgTable("showcase_screenshots", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  imageUrl: text("image_url").notNull(),
  caption: text("caption"),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ShowcaseScreenshot = typeof showcaseScreenshotsTable.$inferSelect;
export type InsertShowcaseScreenshots = typeof showcaseScreenshotsTable.$inferInsert;
