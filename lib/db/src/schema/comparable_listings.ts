import { pgTable, text, uuid, timestamp, real } from "drizzle-orm/pg-core";

export const comparableListingsTable = pgTable("comparable_listings", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleProfileId: uuid("vehicle_profile_id").notNull(),
  url: text("url").notNull(),
  title: text("title"),
  price: real("price"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ComparableListing = typeof comparableListingsTable.$inferSelect;
export type InsertComparableListings = typeof comparableListingsTable.$inferInsert;
