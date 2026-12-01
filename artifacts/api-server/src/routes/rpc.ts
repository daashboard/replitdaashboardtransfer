/**
 * RPC route — replacements for Supabase database functions.
 */
import { Router, type Request, type Response } from "express";
import { clerkClient, getAuth } from "@clerk/express";
import { randomUUID } from "node:crypto";
import { db } from "@workspace/db";
import {
  betaAccessTokensTable,
  purchasesTable,
  userRolesTable,
  betaApplicationsTable,
} from "@workspace/db";
import { eq, and, isNull, isNotNull, sql } from "drizzle-orm";

const router = Router();

function getUserId(req: Request): string | null {
  return getAuth(req)?.userId ?? null;
}

async function isAdmin(userId: string): Promise<boolean> {
  const roles = await db
    .select({ id: userRolesTable.id })
    .from(userRolesTable)
    .where(and(eq(userRolesTable.userId, userId), eq(userRolesTable.role, "admin")))
    .limit(1);
  return roles.length > 0;
}

interface AdminAccount {
  userId: string;
  email: string | null;
  name: string | null;
}

function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 255
    ? email
    : null;
}

async function requireAdmin(req: Request, res: Response): Promise<string | null> {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return null;
  }
  if (!(await isAdmin(userId))) {
    res.status(403).json({ error: "Admin access required" });
    return null;
  }
  return userId;
}

async function findClerkUserByEmail(email: string) {
  const response = await clerkClient.users.getUserList({
    emailAddress: [email],
    limit: 10,
  });
  return response.data.find(
    (user) =>
      user.primaryEmailAddress?.emailAddress?.toLowerCase() === email ||
      user.emailAddresses.some((address) => address.emailAddress.toLowerCase() === email),
  );
}

async function toAdminAccount(userId: string): Promise<AdminAccount> {
  try {
    const user = await clerkClient.users.getUser(userId);
    return {
      userId,
      email: user.primaryEmailAddress?.emailAddress ?? null,
      name: user.fullName ?? null,
    };
  } catch {
    return { userId, email: null, name: null };
  }
}

// POST /api/rpc/is_admin
// Resolve the caller's role server-side so regular users never need access to
// the admin-only user_roles table.
router.post("/is_admin", async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  try {
    return res.json(await isAdmin(userId));
  } catch (err) {
    req.log.error(err, "is_admin RPC failed");
    return res.status(500).json({ error: "Unable to resolve account role" });
  }
});

// POST /api/rpc/list_admin_accounts
router.post("/list_admin_accounts", async (req: Request, res: Response) => {
  const actorId = await requireAdmin(req, res);
  if (!actorId) return;

  try {
    const roles = await db
      .select({ userId: userRolesTable.userId })
      .from(userRolesTable)
      .where(eq(userRolesTable.role, "admin"));
    const userIds = [...new Set(roles.map((role) => role.userId))];
    const accounts = await Promise.all(userIds.map(toAdminAccount));
    return res.json(
      accounts
        .map((account) => ({ ...account, isCurrentUser: account.userId === actorId }))
        .sort((a, b) => (a.email ?? a.userId).localeCompare(b.email ?? b.userId)),
    );
  } catch (err) {
    req.log.error(err, "list_admin_accounts RPC failed");
    return res.status(502).json({ error: "Unable to load administrator accounts" });
  }
});

// POST /api/rpc/grant_admin_access
router.post("/grant_admin_access", async (req: Request, res: Response) => {
  const actorId = getUserId(req);
  if (!actorId) return res.status(401).json({ error: "Unauthorized" });
  const email = normalizeEmail(req.body?.email);
  if (!email) return res.status(400).json({ error: "Enter a valid email address" });

  try {
    const outcome = await db.transaction(async (tx) => {
      // Serialize role mutations even though the legacy role table does not
      // yet have a unique user/role constraint. Re-check the actor under the
      // same lock so a revoked administrator cannot complete a queued request.
      await tx.execute(sql`SELECT pg_advisory_xact_lock(921733)`);
      const [actorRole] = await tx
        .select({ id: userRolesTable.id })
        .from(userRolesTable)
        .where(and(eq(userRolesTable.userId, actorId), eq(userRolesTable.role, "admin")))
        .limit(1);
      if (!actorRole) return { status: "forbidden" as const };

      const user = await findClerkUserByEmail(email);
      if (!user) return { status: "not-found" as const };

      const [existingRole] = await tx
        .select({ id: userRolesTable.id })
        .from(userRolesTable)
        .where(and(eq(userRolesTable.userId, user.id), eq(userRolesTable.role, "admin")))
        .limit(1);
      if (existingRole) {
        return {
          status: "already-admin" as const,
          account: {
            userId: user.id,
            email: user.primaryEmailAddress?.emailAddress ?? email,
            name: user.fullName ?? null,
          },
        };
      }

      await tx.insert(userRolesTable).values({ userId: user.id, role: "admin" });
      return {
        status: "granted" as const,
        account: {
          userId: user.id,
          email: user.primaryEmailAddress?.emailAddress ?? email,
          name: user.fullName ?? null,
        },
      };
    });

    if (outcome.status === "forbidden") {
      return res.status(403).json({ error: "Admin access required" });
    }
    if (outcome.status === "not-found") {
      return res.status(404).json({
        error: "No registered account was found for that email in this environment",
      });
    }
    return res.json(outcome);
  } catch (err) {
    req.log.error(err, "grant_admin_access RPC failed");
    return res.status(502).json({ error: "Unable to grant administrator access" });
  }
});

// POST /api/rpc/revoke_admin_access
router.post("/revoke_admin_access", async (req: Request, res: Response) => {
  const actorId = getUserId(req);
  if (!actorId) return res.status(401).json({ error: "Unauthorized" });
  const targetUserId = typeof req.body?.userId === "string" ? req.body.userId : "";
  if (!targetUserId) return res.status(400).json({ error: "An administrator account is required" });

  try {
    const outcome = await db.transaction(async (tx) => {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(921733)`);
      const [actorRole] = await tx
        .select({ id: userRolesTable.id })
        .from(userRolesTable)
        .where(and(eq(userRolesTable.userId, actorId), eq(userRolesTable.role, "admin")))
        .limit(1);
      if (!actorRole) return "forbidden" as const;

      const roles = await tx
        .select({ userId: userRolesTable.userId })
        .from(userRolesTable)
        .where(eq(userRolesTable.role, "admin"));
      const adminIds = new Set(roles.map((role) => role.userId));
      if (!adminIds.has(targetUserId)) return "not-admin" as const;
      if (adminIds.size <= 1) return "last-admin" as const;
      if (targetUserId === actorId) return "self-removal" as const;

      await tx
        .delete(userRolesTable)
        .where(and(eq(userRolesTable.userId, targetUserId), eq(userRolesTable.role, "admin")));
      return "revoked" as const;
    });

    if (outcome === "not-admin") {
      return res.status(404).json({ error: "That account is not an administrator" });
    }
    if (outcome === "forbidden") {
      return res.status(403).json({ error: "Admin access required" });
    }
    if (outcome === "last-admin") {
      return res.status(409).json({ error: "At least one administrator must remain" });
    }
    if (outcome === "self-removal") {
      return res.status(400).json({ error: "You cannot remove your own administrator access" });
    }
    return res.json({ status: "revoked" });
  } catch (err) {
    req.log.error(err, "revoke_admin_access RPC failed");
    return res.status(500).json({ error: "Unable to revoke administrator access" });
  }
});

// POST /api/rpc/has_beta_access
router.post("/has_beta_access", async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  try {
    const token = await db
      .select()
      .from(betaAccessTokensTable)
      .where(
        and(
          eq(betaAccessTokensTable.userId, userId),
          isNotNull(betaAccessTokensTable.claimedAt),
        ),
      )
      .limit(1);
    return res.json(token.length > 0);
  } catch {
    return res.json(false);
  }
});

// POST /api/rpc/claim_beta_token
router.post("/claim_beta_token", async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const { _token } = req.body;
  if (typeof _token !== "string" || !_token.trim()) {
    return res.status(400).json({ error: "A beta token is required" });
  }
  try {
    // A beta entitlement is the recorded authenticated claim, not an available
    // token. The single conditional update makes a token redeemable by exactly
    // one account while keeping already-claimed historical tokens valid.
    const [claimedToken] = await db
      .update(betaAccessTokensTable)
      .set({ userId, claimedAt: new Date(), isActive: false })
      .where(
        and(
          eq(betaAccessTokensTable.token, _token.trim().toUpperCase()),
          eq(betaAccessTokensTable.isActive, true),
          isNull(betaAccessTokensTable.userId),
        ),
      )
      .returning({ id: betaAccessTokensTable.id });
    return res.json(Boolean(claimedToken));
  } catch {
    return res.json(false);
  }
});

// POST /api/rpc/approve_beta_application
router.post("/approve_beta_application", async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const { _application_id, _notes } = req.body;
  if (typeof _application_id !== "string" || !_application_id) {
    return res.status(400).json({ error: "An application ID is required" });
  }
  try {
    if (!(await isAdmin(userId))) return res.status(403).json({ error: "Admin access required" });

    const approval = await db.transaction(async (tx) => {
      // This update both reserves the pending application and serializes
      // concurrent approval attempts. Only the request that changes this row
      // can create a new token.
      const [application] = await tx
        .update(betaApplicationsTable)
        .set({
          status: "approved",
          reviewedAt: new Date(),
          reviewedBy: userId,
          reviewNotes: typeof _notes === "string" ? _notes.slice(0, 2_000) : null,
        })
        .where(
          and(
            eq(betaApplicationsTable.id, _application_id),
            eq(betaApplicationsTable.status, "pending"),
            isNull(betaApplicationsTable.issuedTokenId),
          ),
        )
        .returning({ id: betaApplicationsTable.id, email: betaApplicationsTable.email });

      if (!application) {
        const [existingApplication] = await tx
          .select({
            id: betaApplicationsTable.id,
            issuedTokenId: betaApplicationsTable.issuedTokenId,
          })
          .from(betaApplicationsTable)
          .where(eq(betaApplicationsTable.id, _application_id))
          .limit(1);
        if (!existingApplication) return { status: "not-found" as const };
        if (!existingApplication.issuedTokenId) return { status: "not-pending" as const };

        const [existingToken] = await tx
          .select({ token: betaAccessTokensTable.token })
          .from(betaAccessTokensTable)
          .where(eq(betaAccessTokensTable.id, existingApplication.issuedTokenId))
          .limit(1);
        return existingToken
          ? { status: "existing" as const, applicationId: existingApplication.id, token: existingToken.token }
          : { status: "not-pending" as const };
      }

      const token = `BETA-${randomUUID().replaceAll("-", "").slice(0, 20).toUpperCase()}`;
      const [newToken] = await tx
        .insert(betaAccessTokensTable)
        .values({ token, email: application.email, isActive: true, notes: typeof _notes === "string" ? _notes.slice(0, 2_000) : null })
        .returning({ id: betaAccessTokensTable.id });
      await tx
        .update(betaApplicationsTable)
        .set({ issuedTokenId: newToken.id })
        .where(eq(betaApplicationsTable.id, application.id));
      return { status: "approved" as const, applicationId: application.id, token };
    });

    if (approval.status === "not-found") {
      return res.status(404).json({ error: "Beta application not found" });
    }
    if (approval.status === "not-pending") {
      return res.status(409).json({ error: "This beta application cannot be approved" });
    }
    return res.json([{ application_id: approval.applicationId, token: approval.token }]);
  } catch (err) {
    req.log.error(err);
    return res.status(500).json({ error: "Failed to approve application" });
  }
});

// POST /api/rpc/submit_beta_application
// Public by design, but deliberately narrow: anonymous visitors can submit an
// application, never enumerate, modify, or delete other applicants' data.
router.post("/submit_beta_application", async (req: Request, res: Response) => {
  const {
    name,
    email,
    purchaseTimeline,
    worksForDealership,
    worksForCompetitor,
    competitorDetails,
    ndaAgreed,
  } = req.body ?? {};
  const normalizedName = typeof name === "string" ? name.trim() : "";
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const normalizedTimeline = typeof purchaseTimeline === "string" ? purchaseTimeline : "";
  const normalizedDetails = typeof competitorDetails === "string" ? competitorDetails.trim() : "";
  const validTimelines = new Set([
    "within_2_weeks",
    "within_1_month",
    "1_to_3_months",
    "3_to_6_months",
    "6_to_12_months",
    "just_researching",
  ]);

  if (
    !normalizedName ||
    normalizedName.length > 120 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
    normalizedEmail.length > 255 ||
    !validTimelines.has(normalizedTimeline) ||
    ndaAgreed !== true ||
    ((worksForDealership === true || worksForCompetitor === true) && !normalizedDetails) ||
    normalizedDetails.length > 500
  ) {
    return res.status(400).json({ error: "Please provide a complete, valid beta application" });
  }

  try {
    await db.insert(betaApplicationsTable).values({
      name: normalizedName,
      email: normalizedEmail,
      useCase: "",
      purchaseTimeline: normalizedTimeline,
      worksForDealership: worksForDealership === true,
      worksForCompetitor: worksForCompetitor === true,
      competitorDetails: normalizedDetails || null,
      ndaAgreed: true,
      ndaAgreedAt: new Date(),
    });
    return res.status(201).json({ submitted: true });
  } catch (err) {
    req.log.error(err, "submit_beta_application RPC failed");
    return res.status(500).json({ error: "Unable to submit beta application" });
  }
});

// Admin analytics use bounded, aggregate-only queries.  These helpers keep
// client-provided windows and limits from becoming unbounded SQL inputs.
function analyticsArgs(body: unknown, defaults: { days: number; limit: number; minSample: number }) {
  const input = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const integer = (value: unknown, fallback: number, min: number, max: number) => {
    const parsed = typeof value === "number" || typeof value === "string" ? Number(value) : NaN;
    return Number.isFinite(parsed) ? Math.min(max, Math.max(min, Math.trunc(parsed))) : fallback;
  };
  return {
    days: integer(input._days, defaults.days, 1, 1095),
    limit: integer(input._limit, defaults.limit, 1, 100),
    minSample: integer(input._min_sample, defaults.minSample, 1, 1000),
    minWords: integer(input._min_words, 2, 1, 5),
    maxWords: integer(input._max_words, 3, 1, 5),
    minOccurrences: integer(input._min_occurrences, 1, 1, 1000),
    condition: typeof input._condition === "string" ? input._condition.slice(0, 40) : null,
    acquisition: typeof input._acquisition === "string" ? input._acquisition.slice(0, 40) : null,
    knownTerms: Array.isArray(input._known_terms)
      ? input._known_terms.filter((term): term is string => typeof term === "string").slice(0, 500)
      : [],
  };
}

async function runAnalytics(
  req: Request,
  res: Response,
  query: (args: ReturnType<typeof analyticsArgs>) => ReturnType<typeof sql>,
  defaults: { days: number; limit: number; minSample: number },
) {
  if (!(await requireAdmin(req, res))) return;
  try {
    const result = await db.execute(query(analyticsArgs(req.body, defaults)));
    return res.json(result.rows);
  } catch (err) {
    req.log.error(err, "admin analytics RPC failed");
    return res.status(500).json({ error: "Unable to load analytics" });
  }
}

router.post("/admin_analytics_top_phrases", (req, res) =>
  runAnalytics(req, res, ({ days, limit, minWords, maxWords, minOccurrences }) => sql`
    WITH words AS (
      SELECT m.id AS message_id, m.user_id, w.word, w.position
      FROM chat_messages m
      CROSS JOIN LATERAL regexp_split_to_table(
        trim(regexp_replace(lower(m.content), '[^a-z0-9]+', ' ', 'g')), '\s+'
      ) WITH ORDINALITY AS w(word, position)
      WHERE m.role = 'user' AND m.created_at >= now() - (${days} * interval '1 day')
    ), numbered AS (
      SELECT user_id, word, lead(word) OVER w AS next_word,
        lead(word, 2) OVER w AS third_word
      FROM words
      WINDOW w AS (PARTITION BY message_id ORDER BY position)
    ), phrases AS (
      SELECT user_id, word || ' ' || next_word AS phrase FROM numbered
      WHERE length(word) > 1 AND length(next_word) > 1
      UNION ALL
      SELECT user_id, word || ' ' || next_word || ' ' || third_word FROM numbered
      WHERE length(word) > 1 AND length(next_word) > 1 AND length(third_word) > 1
    )
    SELECT phrase, count(*)::int AS occurrences, count(DISTINCT user_id)::int AS distinct_users
    FROM phrases
    WHERE array_length(regexp_split_to_array(phrase, '\s+'), 1) BETWEEN ${minWords} AND ${maxWords}
      AND occurrences >= ${minOccurrences}
    GROUP BY phrase ORDER BY occurrences DESC, phrase LIMIT ${limit}
  `, { days: 30, limit: 50, minSample: 2 }),
);

router.post("/admin_analytics_top_vehicles", (req, res) =>
  runAnalytics(req, res, ({ days, limit, condition, acquisition }) => sql`
    SELECT model_year, coalesce(make, '') AS make, coalesce(model, '') AS model,
      coalesce(trim, '') AS trim_name, count(*)::int AS profile_count,
      count(DISTINCT user_id)::int AS distinct_users
    FROM vehicle_profiles
    WHERE created_at >= now() - (${days} * interval '1 day')
      AND (${condition}::text IS NULL OR condition = ${condition}::text)
      AND (${acquisition}::text IS NULL OR acquisition_type = ${acquisition}::text)
    GROUP BY model_year, make, model, trim
    ORDER BY profile_count DESC, distinct_users DESC
    LIMIT ${limit}
  `, { days: 90, limit: 50, minSample: 1 }),
);

router.post("/admin_analytics_credit_by_vehicle", (req, res) =>
  runAnalytics(req, res, ({ days, limit, minSample }) => sql`
    WITH latest_scores AS (
      SELECT DISTINCT ON (user_id) user_id, score
      FROM credit_score_entries
      WHERE recorded_at >= now() - (${days} * interval '1 day')
      ORDER BY user_id, recorded_at DESC
    )
    SELECT coalesce(v.make, '') AS make, coalesce(v.model, '') AS model,
      count(DISTINCT v.user_id)::int AS user_count,
      round(avg(s.score)::numeric, 2)::float8 AS avg_credit_score,
      min(s.score)::int AS min_credit_score, max(s.score)::int AS max_credit_score
    FROM vehicle_profiles v
    JOIN latest_scores s ON s.user_id = v.user_id
    WHERE v.created_at >= now() - (${days} * interval '1 day')
      AND v.make IS NOT NULL AND v.model IS NOT NULL
    GROUP BY v.make, v.model
    HAVING count(DISTINCT v.user_id) >= ${minSample}
    ORDER BY user_count DESC, avg_credit_score DESC LIMIT ${limit}
  `, { days: 180, limit: 50, minSample: 5 }),
);

router.post("/admin_analytics_otd_by_vehicle", (req, res) =>
  runAnalytics(req, res, ({ days, limit, minSample }) => sql`
    SELECT coalesce(v.make, '') AS make, coalesce(v.model, '') AS model,
      count(*)::int AS scenario_count, count(DISTINCT v.user_id)::int AS distinct_users,
      round(avg(s.selling_price)::numeric, 2)::float8 AS avg_selling_price,
      round(avg(
        coalesce(s.selling_price, 0) - coalesce(s.trade_in_credit, 0)
        + coalesce(s.documentation_fee, 0) + coalesce(s.registration_fee, 0)
        + coalesce(s.title_fee, 0) + coalesce(s.title_registration, 0)
        + coalesce(s.non_taxable_fees, 0)
        + (greatest(coalesce(s.selling_price, 0) - coalesce(s.trade_in_credit, 0), 0)
          * coalesce(s.sales_tax_rate, 0) / 100)
      )::numeric, 2)::float8 AS avg_otd_price,
      round(avg(s.trade_in_credit)::numeric, 2)::float8 AS avg_trade_in,
      round(avg(s.documentation_fee)::numeric, 2)::float8 AS avg_doc_fee,
      round(avg(s.sales_tax_rate)::numeric, 2)::float8 AS avg_tax_rate
    FROM otd_scenarios s
    JOIN vehicle_profiles v ON v.id = s.vehicle_profile_id
    WHERE s.deleted_at IS NULL AND s.created_at >= now() - (${days} * interval '1 day')
      AND v.make IS NOT NULL AND v.model IS NOT NULL
    GROUP BY v.make, v.model
    HAVING count(*) >= ${minSample}
    ORDER BY scenario_count DESC, avg_otd_price DESC LIMIT ${limit}
  `, { days: 180, limit: 50, minSample: 3 }),
);

router.post("/admin_analytics_deal_metrics", (req, res) =>
  runAnalytics(req, res, ({ days, limit, minSample }) => sql`
    SELECT d.acquisition_type, count(*)::int AS deal_count,
      count(DISTINCT v.user_id)::int AS distinct_users,
      round(avg(calculated_monthly_payment)::numeric, 2)::float8 AS avg_monthly_payment,
      round(avg(calculated_total_cost)::numeric, 2)::float8 AS avg_total_cost,
      round(avg(finance_apr)::numeric, 2)::float8 AS avg_finance_apr,
      round(avg(finance_term_months)::numeric, 2)::float8 AS avg_finance_term_months,
      round(avg(finance_down_payment)::numeric, 2)::float8 AS avg_finance_down_payment,
      round(avg(lease_term_months)::numeric, 2)::float8 AS avg_lease_term_months,
      round(avg(lease_due_at_signing)::numeric, 2)::float8 AS avg_lease_due_at_signing
    FROM deals d JOIN vehicle_profiles v ON v.id = d.vehicle_profile_id
    WHERE d.created_at >= now() - (${days} * interval '1 day')
    GROUP BY d.acquisition_type
    HAVING count(*) >= ${minSample}
    ORDER BY deal_count DESC LIMIT ${limit}
  `, { days: 180, limit: 50, minSample: 3 }),
);

router.post("/admin_analytics_dealership_reputation", (req, res) =>
  runAnalytics(req, res, ({ days, limit, minSample }) => sql`
    SELECT coalesce(c.dealership_name, '') AS dealership_name,
      coalesce(c.dealership_location, '') AS location, count(*)::int AS lookup_count,
      count(DISTINCT v.user_id)::int AS distinct_users,
      round(avg(c.overall_rating)::numeric, 2)::float8 AS avg_overall,
      round(avg(c.google_rating)::numeric, 2)::float8 AS avg_google,
      round(avg(c.cars_com_rating)::numeric, 2)::float8 AS avg_cars_com,
      round(avg(c.autotrader_rating)::numeric, 2)::float8 AS avg_autotrader,
      round(avg(c.edmunds_rating)::numeric, 2)::float8 AS avg_edmunds,
      round(avg(c.caredge_rating)::numeric, 2)::float8 AS avg_caredge,
      max(c.created_at)::text AS last_seen
    FROM dealer_sentiment_cache c JOIN vehicle_profiles v ON v.id = c.vehicle_profile_id
    WHERE c.created_at >= now() - (${days} * interval '1 day')
    GROUP BY c.dealership_name, c.dealership_location
    HAVING count(*) >= ${minSample}
    ORDER BY lookup_count DESC, avg_overall DESC NULLS LAST LIMIT ${limit}
  `, { days: 180, limit: 50, minSample: 2 }),
);

router.post("/admin_analytics_content_gaps", (req, res) =>
  runAnalytics(req, res, ({ days, limit, minWords, maxWords, minOccurrences, knownTerms }) => sql`
    WITH words AS (
      SELECT m.id AS message_id, m.user_id, w.word, w.position
      FROM chat_messages m
      CROSS JOIN LATERAL regexp_split_to_table(
        trim(regexp_replace(lower(m.content), '[^a-z0-9]+', ' ', 'g')), '\s+'
      ) WITH ORDINALITY AS w(word, position)
      WHERE m.role = 'user' AND m.created_at >= now() - (${days} * interval '1 day')
    ), numbered AS (
      SELECT user_id, word, lead(word) OVER w AS next_word,
        lead(word, 2) OVER w AS third_word
      FROM words WINDOW w AS (PARTITION BY message_id ORDER BY position)
    ), phrases AS (
      SELECT user_id, word || ' ' || next_word AS phrase FROM numbered
      WHERE length(word) > 1 AND length(next_word) > 1
      UNION ALL
      SELECT user_id, word || ' ' || next_word || ' ' || third_word FROM numbered
      WHERE length(word) > 1 AND length(next_word) > 1 AND length(third_word) > 1
    ), grouped AS (
      SELECT phrase, count(*)::int AS occurrences, count(DISTINCT user_id)::int AS distinct_users
      FROM phrases GROUP BY phrase
    )
    SELECT phrase, occurrences, distinct_users FROM grouped
    WHERE array_length(regexp_split_to_array(phrase, '\s+'), 1) BETWEEN ${minWords} AND ${maxWords}
      AND occurrences >= ${minOccurrences}
      AND NOT EXISTS (
        SELECT 1 FROM unnest(${knownTerms}::text[]) term
        WHERE phrase ILIKE '%' || term || '%'
      )
    ORDER BY occurrences DESC, phrase LIMIT ${limit}
  `, { days: 60, limit: 60, minSample: 1 }),
);

router.post("/admin_analytics_incentive_trends", (req, res) =>
  runAnalytics(req, res, ({ days, limit, minSample }) => sql`
    WITH snapshots AS (
      SELECT s.user_id, s.saved_at, v.make, v.model,
        jsonb_array_length(CASE WHEN jsonb_typeof(s.results->'finance') = 'array' THEN s.results->'finance' ELSE '[]'::jsonb END) AS finance_offers,
        jsonb_array_length(CASE WHEN jsonb_typeof(s.results->'cash') = 'array' THEN s.results->'cash' ELSE '[]'::jsonb END) AS cash_offers,
        jsonb_array_length(CASE WHEN jsonb_typeof(s.results->'lease') = 'array' THEN s.results->'lease' ELSE '[]'::jsonb END) AS lease_offers
      FROM vehicle_incentive_snapshots s
      JOIN vehicle_profiles v ON v.id = s.vehicle_profile_id
      WHERE s.saved_at >= now() - (${days} * interval '1 day')
        AND v.make IS NOT NULL AND v.model IS NOT NULL
    )
    SELECT make, model, count(*)::int AS snapshot_count,
      count(DISTINCT user_id)::int AS distinct_users,
      round(avg(finance_offers)::numeric, 2)::float8 AS avg_finance_offers,
      round(avg(cash_offers)::numeric, 2)::float8 AS avg_cash_offers,
      round(avg(lease_offers)::numeric, 2)::float8 AS avg_lease_offers,
      round(avg(finance_offers + cash_offers + lease_offers)::numeric, 2)::float8 AS avg_total_offers,
      max(saved_at)::text AS last_snapshot
    FROM snapshots GROUP BY make, model
    HAVING count(*) >= ${minSample}
    ORDER BY snapshot_count DESC, last_snapshot DESC LIMIT ${limit}
  `, { days: 180, limit: 50, minSample: 2 }),
);

export default router;
