import { pgTable, text, uuid, timestamp, boolean } from "drizzle-orm/pg-core";

export const dealerThreadsTable = pgTable("dealer_threads", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  dealRoomId: uuid("deal_room_id").notNull(),
  dealRoomVehicleId: uuid("deal_room_vehicle_id"),
  dealershipName: text("dealership_name").notNull(),
  dealershipEmail: text("dealership_email"),
  dealershipCity: text("dealership_city"),
  dealershipState: text("dealership_state"),
  vehicleVin: text("vehicle_vin"),
  stockNumber: text("stock_number"),
  status: text("status").notNull().default("draft"),
  subject: text("subject"),
  draftBody: text("draft_body"),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  providerThreadId: text("provider_thread_id"),
  lastReplyAt: timestamp("last_reply_at", { withTimezone: true }),
  botDeflected: boolean("bot_deflected").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type DealerThread = typeof dealerThreadsTable.$inferSelect;
export type InsertDealerThread = typeof dealerThreadsTable.$inferInsert;
