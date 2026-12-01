import { pgTable, text, uuid, timestamp, jsonb } from "drizzle-orm/pg-core";

export const vehicleIncentiveSearchesTable = pgTable("vehicle_incentive_searches", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  vehicleProfileId: uuid("vehicle_profile_id").notNull().unique(),
  results: jsonb("results").notNull(),
  citations: jsonb("citations"),
  queryLabel: text("query_label"),
  fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const vehicleIncentiveSnapshotsTable = pgTable("vehicle_incentive_snapshots", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  vehicleProfileId: uuid("vehicle_profile_id").notNull(),
  results: jsonb("results").notNull(),
  citations: jsonb("citations").notNull().default({}),
  queryLabel: text("query_label"),
  savedAt: timestamp("saved_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type VehicleIncentiveSearch = typeof vehicleIncentiveSearchesTable.$inferSelect;
export type VehicleIncentiveSnapshot = typeof vehicleIncentiveSnapshotsTable.$inferSelect;
export type InsertVehicleIncentiveSearches = typeof vehicleIncentiveSearchesTable.$inferInsert;
export type InsertVehicleIncentiveSnapshots = typeof vehicleIncentiveSnapshotsTable.$inferInsert;
