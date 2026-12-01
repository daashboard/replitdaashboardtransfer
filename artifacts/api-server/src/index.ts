import app from "./app";
import { logger } from "./lib/logger";
import { ensureStripeSchemaIfNeeded } from "./lib/ensureStripeSchema";
import { getStripeSync } from "./stripeClient";
import { runMigrations } from "stripe-replit-sync";
import { db, userRolesTable } from "@workspace/db";
import { and, eq } from "drizzle-orm";
import { clerkClient } from "@clerk/express";

const rawPort = process.env["PORT"];

async function initStripe(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  const domain = process.env.REPLIT_DOMAINS?.split(",")[0];
  if (!databaseUrl || !domain) {
    logger.warn("DATABASE_URL or REPLIT_DOMAINS not set — skipping Stripe initialization");
    return;
  }
  try {
    // The order is important: schema first, then StripeSync webhook setup and
    // finally backfill. All operations are idempotent across restarts.
    await runMigrations({ databaseUrl });
    await ensureStripeSchemaIfNeeded((message) => logger.info(message));
    const stripeSync = await getStripeSync();
    await stripeSync.findOrCreateManagedWebhook(`https://${domain}/api/stripe/webhook`);
    await stripeSync.syncBackfill();
    logger.info("Stripe schema, webhook, and backfill initialized");
  } catch (err) {
    // The rest of the application remains available if Stripe is disconnected.
    logger.error({ err }, "Stripe initialization failed");
  }
}

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

/**
 * Ensures the first admin exists in the database.
 *
 * Supports two modes (checked in order):
 *   1. INITIAL_ADMIN_EMAIL — looks up the user in the Clerk environment that the
 *      server is currently running with (live keys in production, test keys in dev).
 *      This is the correct mode to use in production because Replit automatically
 *      swaps test↔live Clerk keys, so the user ID changes across environments.
 *   2. INITIAL_ADMIN_USER_ID — inserts a hardcoded Clerk user ID directly.
 *      Useful for local dev when you already know the user ID.
 *
 * Both modes are idempotent: they skip if the target user is already an admin.
 * They do NOT remove other admin rows, so running with a different value is safe.
 */
async function bootstrapFirstAdmin() {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const fallbackUserId = process.env.INITIAL_ADMIN_USER_ID?.trim();

  async function ensureAdmin(userId: string, label: string) {
    const existing = await db
      .select({ id: userRolesTable.id })
      .from(userRolesTable)
      .where(and(eq(userRolesTable.userId, userId), eq(userRolesTable.role, "admin")))
      .limit(1);
    if (existing.length > 0) {
      logger.info({ userId, label }, "Bootstrap: user is already admin — skipping");
      return;
    }
    await db.insert(userRolesTable).values({ userId, role: "admin" });
    logger.info({ userId, label }, "Bootstrap: inserted admin row");
  }

  // Mode 1: email-based lookup (works correctly across Clerk environments)
  if (email) {
    try {
      const response = await clerkClient.users.getUserList({ emailAddress: [email], limit: 10 });
      const user = response.data.find((u) =>
        u.emailAddresses.some((a) => a.emailAddress.toLowerCase() === email),
      );
      if (user) {
        await ensureAdmin(user.id, `email:${email}`);
        return;
      }
      logger.warn({ email }, "Bootstrap: no Clerk user found for INITIAL_ADMIN_EMAIL");
    } catch (err) {
      logger.error({ err, email }, "Bootstrap: Clerk lookup failed — falling back to userId");
    }
  }

  // Mode 2: hardcoded userId fallback
  if (fallbackUserId) {
    try {
      await ensureAdmin(fallbackUserId, "INITIAL_ADMIN_USER_ID");
    } catch (err) {
      logger.error({ err }, "Bootstrap: failed to insert admin row — continuing");
    }
  }
}

await initStripe();
await bootstrapFirstAdmin();

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
