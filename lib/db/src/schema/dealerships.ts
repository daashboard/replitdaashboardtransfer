import { pgTable, text, uuid, timestamp } from "drizzle-orm/pg-core";

export const dealershipsTable = pgTable("dealerships", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  salespersonName: text("salesperson_name"),
  salespersonPhone: text("salesperson_phone"),
  salespersonEmail: text("salesperson_email"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Dealership = typeof dealershipsTable.$inferSelect;
export type InsertDealerships = typeof dealershipsTable.$inferInsert;
