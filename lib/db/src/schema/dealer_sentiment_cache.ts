import { pgTable, text, uuid, timestamp, real, jsonb } from "drizzle-orm/pg-core";

export const dealerSentimentCacheTable = pgTable("dealer_sentiment_cache", {
  id: uuid("id").primaryKey().defaultRandom(),
  vehicleProfileId: uuid("vehicle_profile_id").notNull(),
  dealershipName: text("dealership_name").notNull(),
  dealershipLocation: text("dealership_location"),
  overallRating: real("overall_rating"),
  googleRating: real("google_rating"),
  carsComRating: real("cars_com_rating"),
  autotraderRating: real("autotrader_rating"),
  edmundsRating: real("edmunds_rating"),
  caredgeRating: real("caredge_rating"),
  platformRatings: jsonb("platform_ratings").notNull().default({}),
  positiveReviews: jsonb("positive_reviews"),
  negativeReviews: jsonb("negative_reviews"),
  rawResponse: text("raw_response"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type DealerSentimentCache = typeof dealerSentimentCacheTable.$inferSelect;
export type InsertDealerSentimentCache = typeof dealerSentimentCacheTable.$inferInsert;
