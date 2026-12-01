import { pgTable, text, uuid, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";

export const dealRoomVehiclesTable = pgTable("deal_room_vehicles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  dealRoomId: uuid("deal_room_id").notNull(),
  vehicleProfileId: uuid("vehicle_profile_id"),
  modelYear: integer("model_year"),
  make: text("make"),
  model: text("model"),
  trim: text("trim"),
  vin: text("vin"),
  stockNumber: text("stock_number"),
  mustHaveOptions: text("must_have_options").array(),
  exteriorColor: text("exterior_color"),
  interiorColor: text("interior_color"),
  targetPrice: real("target_price"),
  isPreferred: boolean("is_preferred").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type DealRoomVehicle = typeof dealRoomVehiclesTable.$inferSelect;
export type InsertDealRoomVehicle = typeof dealRoomVehiclesTable.$inferInsert;
