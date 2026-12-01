import { pgTable, text, uuid, timestamp, boolean } from "drizzle-orm/pg-core";

export const betaAccessTokensTable = pgTable("beta_access_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  token: text("token").notNull().unique(),
  email: text("email"),
  userId: text("user_id"),
  isActive: boolean("is_active").notNull().default(true),
  notes: text("notes"),
  claimedAt: timestamp("claimed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const betaApplicationsTable = pgTable("beta_applications", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  useCase: text("use_case").notNull(),
  applicantRole: text("applicant_role"),
  company: text("company"),
  purchaseTimeline: text("purchase_timeline"),
  referralSource: text("referral_source"),
  worksForDealership: boolean("works_for_dealership").notNull().default(false),
  worksForCompetitor: boolean("works_for_competitor").notNull().default(false),
  competitorDetails: text("competitor_details"),
  ndaAgreed: boolean("nda_agreed").notNull().default(false),
  ndaAgreedAt: timestamp("nda_agreed_at", { withTimezone: true }),
  status: text("status").notNull().default("pending"),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  reviewedBy: text("reviewed_by"),
  reviewNotes: text("review_notes"),
  issuedTokenId: uuid("issued_token_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type BetaAccessToken = typeof betaAccessTokensTable.$inferSelect;
export type BetaApplication = typeof betaApplicationsTable.$inferSelect;
export type InsertBetaAccessTokens = typeof betaAccessTokensTable.$inferInsert;
export type InsertBetaApplications = typeof betaApplicationsTable.$inferInsert;
