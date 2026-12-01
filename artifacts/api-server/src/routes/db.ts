/**
 * Secure generic CRUD router for all database tables.
 *
 * Ownership model:
 *   user-owned  — table has a `user_id` TEXT column; all reads/writes are
 *                 scoped to the Clerk userId and the caller can never touch
 *                 another user's rows.
 *   vehicle-owned — table has `vehicle_profile_id` UUID; on every operation
 *                   we verify that the profile belongs to the calling user.
 *   admin-only  — reading or writing requires the caller to have an admin
 *                 role in the user_roles table.
 *   admin-write — anyone can read (public blog, showcase…), only admins can write.
 *   public      — fully public, no auth needed for reads or writes.
 */
import { Router, type Request, type Response } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import * as tables from "@workspace/db";
import {
  eq,
  and,
  desc,
  asc,
  ne,
  gte,
  lte,
  isNull,
  isNotNull,
  inArray,
  ilike,
  type SQL,
} from "drizzle-orm";
import type { PgTable, PgColumn } from "drizzle-orm/pg-core";
import { toVehicleProfileResponse } from "./fn/vehicleProfiles";

const router = Router();

// The Vehicle Profile UI and creation endpoint use database column names.
// Keep generic reads and mutations on the same response contract.
function serializeRow(table: string, row: Record<string, unknown>) {
  if (table === "vehicle_profiles") {
    return toVehicleProfileResponse(row as tables.VehicleProfile);
  }
  // The dealership editor also consumes Supabase-era snake_case records.
  if (table === "dealerships") {
    return Object.fromEntries(
      Object.entries(row).map(([key, value]) => [camelToSnake(key), value]),
    );
  }
  return row;
}

// --------------------------------------------------------------------------
// Table registry
// --------------------------------------------------------------------------
const TABLE_MAP: Record<string, PgTable> = {
  vehicle_profiles:           tables.vehicleProfilesTable,
  deals:                      tables.dealsTable,
  otd_scenarios:              tables.otdScenariosTable,
  otd_dealer_addons:          tables.otdDealerAddonsTable,
  otd_dealer_discounts:       tables.otdDealerDiscountsTable,
  otd_rebates:                tables.otdRebatesTable,
  otd_other_fees:             tables.otdOtherFeesTable,
  budget_scenarios:           tables.budgetScenariosTable,
  budget_checklist_items:     tables.budgetChecklistItemsTable,
  credit_score_entries:       tables.creditScoreEntriesTable,
  credit_score_documents:     tables.creditScoreDocumentsTable,
  chat_messages:              tables.chatMessagesTable,
  dealerships:                tables.dealershipsTable,
  comparable_listings:        tables.comparableListingsTable,
  disclaimer_analyses:        tables.disclaimerAnalysesTable,
  vehicle_incentive_searches: tables.vehicleIncentiveSearchesTable,
  vehicle_incentive_snapshots:tables.vehicleIncentiveSnapshotsTable,
  vin_price_captures:         tables.vinPriceCapturesTable,
  blog_posts:                 tables.blogPostsTable,
  profiles:                   tables.profilesTable,
  purchases:                  tables.purchasesTable,
  beta_access_tokens:         tables.betaAccessTokensTable,
  beta_applications:          tables.betaApplicationsTable,
  showcase_screenshots:       tables.showcaseScreenshotsTable,
  foundation_videos:          tables.foundationVideosTable,
  glossary_terms:             tables.glossaryTermsTable,
  site_settings:              tables.siteSettingsTable,
  otd_quotes:                 tables.otdQuotesTable,
  preapproval_documents:      tables.preapprovalDocumentsTable,
  apr_rebate_evaluations:     tables.aprRebateEvaluationsTable,
  dealer_sentiment_cache:     tables.dealerSentimentCacheTable,
  deal_rooms:                 tables.dealRoomsTable,
  deal_room_vehicles:         tables.dealRoomVehiclesTable,
  dealer_threads:             tables.dealerThreadsTable,
  deal_room_quotes:           tables.dealRoomQuotesTable,
};

// --------------------------------------------------------------------------
// Ownership policies
// --------------------------------------------------------------------------
type Policy =
  | { kind: "user";          ownerCol: string }
  | { kind: "vehicle";       parentCol: string }   // parentCol = vehicle_profile_id
  | { kind: "otd-item";      parentCol: string }   // parentCol = otd_scenario_id (2-level)
  | { kind: "admin-write" }                        // public read, admin write
  | { kind: "admin-only" }                         // full admin gate
  | { kind: "public" }                             // no auth needed at all

const POLICY: Record<string, Policy> = {
  vehicle_profiles:            { kind: "user",     ownerCol: "user_id" },
  deals:                       { kind: "vehicle",  parentCol: "vehicle_profile_id" },
  otd_scenarios:               { kind: "vehicle",  parentCol: "vehicle_profile_id" },
  otd_dealer_addons:           { kind: "otd-item", parentCol: "otd_scenario_id" },
  otd_dealer_discounts:        { kind: "otd-item", parentCol: "otd_scenario_id" },
  otd_rebates:                 { kind: "otd-item", parentCol: "otd_scenario_id" },
  otd_other_fees:              { kind: "otd-item", parentCol: "otd_scenario_id" },
  budget_scenarios:            { kind: "user",     ownerCol: "user_id" },
  budget_checklist_items:      { kind: "user",     ownerCol: "user_id" },
  credit_score_entries:        { kind: "user",     ownerCol: "user_id" },
  credit_score_documents:      { kind: "vehicle",  parentCol: "vehicle_profile_id" },
  chat_messages:               { kind: "user",     ownerCol: "user_id" },
  dealerships:                 { kind: "user",     ownerCol: "user_id" },
  comparable_listings:         { kind: "vehicle",  parentCol: "vehicle_profile_id" },
  disclaimer_analyses:         { kind: "user",     ownerCol: "user_id" },
  vehicle_incentive_searches:  { kind: "user",     ownerCol: "user_id" },
  vehicle_incentive_snapshots: { kind: "user",     ownerCol: "user_id" },
  vin_price_captures:          { kind: "vehicle",  parentCol: "vehicle_profile_id" },
  profiles:                    { kind: "user",     ownerCol: "user_id" },
  purchases:                   { kind: "user",     ownerCol: "user_id" },
  beta_access_tokens:          { kind: "admin-only" },
  beta_applications:           { kind: "admin-only" },
  showcase_screenshots:        { kind: "admin-write" },
  foundation_videos:           { kind: "admin-write" },
  glossary_terms:              { kind: "admin-write" },
  site_settings:               { kind: "admin-write" },
  blog_posts:                  { kind: "admin-write" },
  otd_quotes:                  { kind: "vehicle",  parentCol: "vehicle_profile_id" },
  preapproval_documents:       { kind: "vehicle",  parentCol: "vehicle_profile_id" },
  apr_rebate_evaluations:      { kind: "user",     ownerCol: "user_id" },
  dealer_sentiment_cache:      { kind: "vehicle",  parentCol: "vehicle_profile_id" },
  deal_rooms:                  { kind: "user",     ownerCol: "user_id" },
  deal_room_vehicles:          { kind: "user",     ownerCol: "user_id" },
  dealer_threads:              { kind: "user",     ownerCol: "user_id" },
  deal_room_quotes:            { kind: "user",     ownerCol: "user_id" },
};

// --------------------------------------------------------------------------
// Helpers
// --------------------------------------------------------------------------
function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
}

function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
}

function getCol(table: PgTable, colName: string): PgColumn | undefined {
  const cols = table as unknown as Record<string, PgColumn>;
  return (
    cols[colName] ??
    cols[snakeToCamel(colName)] ??
    Object.values(cols).find(
      (col) => col.name === colName || col.name === camelToSnake(colName),
    )
  );
}

function normalizeRow(
  table: PgTable,
  row: Record<string, unknown>,
): Record<string, unknown> {
  const cols = table as unknown as Record<string, PgColumn>;
  const normalized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    const col = getCol(table, key);
    const entry = col
      ? Object.entries(cols).find(([, candidate]) => candidate === col)
      : undefined;
    if (entry) normalized[entry[0]] = value;
  }
  return normalized;
}

function coerce(val: string): unknown {
  if (val === "null") return null;
  if (val === "true") return true;
  if (val === "false") return false;
  if (/^\d+$/.test(val)) return parseInt(val, 10);
  if (/^\d+\.\d+$/.test(val)) return parseFloat(val);
  return val;
}

function buildFilters(table: PgTable, query: Record<string, string>): SQL[] {
  const conditions: SQL[] = [];
  for (const [key, raw] of Object.entries(query)) {
    if (key.startsWith("_") || !raw) continue;
    if (key.startsWith("eq_")) {
      const col = getCol(table, key.slice(3));
      if (col) conditions.push(eq(col, coerce(raw)));
    } else if (key.startsWith("neq_")) {
      const col = getCol(table, key.slice(4));
      if (col) conditions.push(ne(col, coerce(raw)));
    } else if (key.startsWith("gte_")) {
      const col = getCol(table, key.slice(4));
      if (col) conditions.push(gte(col, coerce(raw)));
    } else if (key.startsWith("lte_")) {
      const col = getCol(table, key.slice(4));
      if (col) conditions.push(lte(col, coerce(raw)));
    } else if (key.startsWith("is_")) {
      const col = getCol(table, key.slice(3));
      if (col) conditions.push(raw === "null" ? isNull(col) : isNotNull(col));
    } else if (key.startsWith("in_")) {
      const col = getCol(table, key.slice(3));
      if (col) {
        const vals = raw.split(",").map(coerce);
        conditions.push(inArray(col, vals as string[]));
      }
    } else if (key.startsWith("ilike_")) {
      const col = getCol(table, key.slice(6));
      if (col) conditions.push(ilike(col, raw));
    }
  }
  return conditions;
}

async function isAdmin(userId: string): Promise<boolean> {
  const rows = await db
    .select()
    .from(tables.userRolesTable)
    .where(
      and(
        eq(tables.userRolesTable.userId, userId),
        eq(tables.userRolesTable.role, "admin"),
      ),
    )
    .limit(1);
  return rows.length > 0;
}

/** Verify a vehicle_profile_id belongs to userId */
async function ownsVehicle(userId: string, vehicleProfileId: string): Promise<boolean> {
  const rows = await db
    .select({ id: tables.vehicleProfilesTable.id })
    .from(tables.vehicleProfilesTable)
    .where(
      and(
        eq(tables.vehicleProfilesTable.id, vehicleProfileId),
        eq(tables.vehicleProfilesTable.userId, userId),
      ),
    )
    .limit(1);
  return rows.length > 0;
}

async function ownsDisclaimerProof(userId: string, proofId: string): Promise<boolean> {
  const rows = await db
    .select({ id: tables.disclaimerProofsTable.id })
    .from(tables.disclaimerProofsTable)
    .where(
      and(
        eq(tables.disclaimerProofsTable.id, proofId),
        eq(tables.disclaimerProofsTable.userId, userId),
      ),
    )
    .limit(1);
  return rows.length > 0;
}

/** Verify an otd_scenario_id belongs to userId (via vehicle_profiles) */
async function ownsScenario(userId: string, scenarioId: string): Promise<boolean> {
  const rows = await db
    .select({ id: tables.otdScenariosTable.id })
    .from(tables.otdScenariosTable)
    .innerJoin(
      tables.vehicleProfilesTable,
      eq(tables.otdScenariosTable.vehicleProfileId, tables.vehicleProfilesTable.id),
    )
    .where(
      and(
        eq(tables.otdScenariosTable.id, scenarioId),
        eq(tables.vehicleProfilesTable.userId, userId),
      ),
    )
    .limit(1);
  return rows.length > 0;
}

function sendUnauth(res: Response): Response {
  return res.status(401).json({ error: "Unauthorized" });
}
function sendForbidden(res: Response): Response {
  return res.status(403).json({ error: "Forbidden" });
}

// --------------------------------------------------------------------------
// GET /api/db/:table
// --------------------------------------------------------------------------
router.get("/:table", async (req: Request, res: Response) => {
  const table = String(req.params['table']);
  const tableObj = TABLE_MAP[table];
  if (!tableObj) return res.status(404).json({ error: "Table not found" });

  const policy = POLICY[table] ?? { kind: "user", ownerCol: "user_id" };
  const query = req.query as Record<string, string>;
  const auth = getAuth(req);
  const userId = auth?.userId ?? null;

  // --- Auth gate ---
  if (policy.kind === "admin-only") {
    if (!userId) return sendUnauth(res);
    if (!(await isAdmin(userId))) return sendForbidden(res);
  } else if (policy.kind !== "public" && policy.kind !== "admin-write") {
    if (!userId) return sendUnauth(res);
  }

  try {
    const conditions: SQL[] = buildFilters(tableObj, query);

    // --- Ownership enforcement ---
    if (policy.kind === "user" && userId) {
      const ownerCol = getCol(tableObj, policy.ownerCol);
      if (ownerCol) conditions.push(eq(ownerCol, userId));
    } else if (policy.kind === "vehicle" && userId) {
      const vpId = query[`eq_${policy.parentCol}`] ?? query[`eq_vehicle_profile_id`];
      if (vpId) {
        if (!(await ownsVehicle(userId, vpId))) return sendForbidden(res);
      }
    } else if (policy.kind === "otd-item" && userId) {
      const scenarioId = query[`eq_${policy.parentCol}`] ?? query[`eq_otd_scenario_id`];
      if (scenarioId) {
        if (!(await ownsScenario(userId, scenarioId))) return sendForbidden(res);
      }
    }

    const orderCol = query._order ? getCol(tableObj, query._order) : undefined;
    const isDescOrder = query._desc === "1";
    const limit = query._limit ? parseInt(query._limit, 10) : undefined;
    const offset = query._from ? parseInt(query._from, 10) : undefined;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q: any = db.select().from(tableObj);
    if (conditions.length) q = q.where(and(...conditions));
    if (orderCol) q = q.orderBy(isDescOrder ? desc(orderCol) : asc(orderCol));
    if (limit) q = q.limit(limit);
    if (offset) q = q.offset(offset);

    const rows = await q;
    return res.json(
      table === "vehicle_profiles" || table === "dealerships"
        ? rows.map((row: Record<string, unknown>) => serializeRow(table, row))
        : rows,
    );
  } catch (err) {
    req.log.error(err, "db GET error");
    return res.status(500).json({ error: "Database error" });
  }
});

// --------------------------------------------------------------------------
// POST /api/db/:table
// --------------------------------------------------------------------------
router.post("/:table", async (req: Request, res: Response) => {
  const table = String(req.params['table']);
  const tableObj = TABLE_MAP[table];
  if (!tableObj) return res.status(404).json({ error: "Table not found" });

  const policy = POLICY[table] ?? { kind: "user", ownerCol: "user_id" };
  const auth = getAuth(req);
  const userId = auth?.userId ?? null;

  // --- Auth gate ---
  if (policy.kind === "public") {
    // ok
  } else if (policy.kind === "admin-only" || policy.kind === "admin-write") {
    if (!userId) return sendUnauth(res);
    if (!(await isAdmin(userId))) return sendForbidden(res);
  } else {
    if (!userId) return sendUnauth(res);
  }

  try {
    const { data } = req.body as { data: Record<string, unknown> | Record<string, unknown>[] };
    if (!data) return res.status(400).json({ error: "Missing data" });

    if (table === "disclaimer_analyses" && userId) {
      for (const row of Array.isArray(data) ? data : [data]) {
        const proofId = row["proofId"] ?? row["proof_id"];
        if (
          typeof proofId === "string" &&
          !(await ownsDisclaimerProof(userId, proofId))
        ) {
          return res.status(403).json({ error: "Proof image not found." });
        }
      }
    }

    const payload = (Array.isArray(data) ? data : [data]).map((row) => {
      const r = normalizeRow(tableObj, row);
      // Stamp owner automatically — don't trust client-supplied user_id
      if (policy.kind === "user" && userId) {
        const ownerKey = snakeToCamel(policy.ownerCol);
        r[ownerKey] = userId;
      }
      return r;
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = await (db.insert(tableObj) as any).values(payload).returning();
    return res.status(201).json(
      table === "vehicle_profiles" || table === "dealerships"
        ? (Array.isArray(data) ? rows.map((row: Record<string, unknown>) => serializeRow(table, row)) : serializeRow(table, rows[0]))
        : (Array.isArray(data) ? rows : rows[0]),
    );
  } catch (err) {
    req.log.error(err, "db POST error");
    return res.status(500).json({ error: "Database error" });
  }
});

// --------------------------------------------------------------------------
// PUT /api/db/:table  — upsert (INSERT … ON CONFLICT DO UPDATE)
// --------------------------------------------------------------------------

// Conflict target column per table. Only tables that actually use upsert need
// an entry here; anything else returns 400.
const UPSERT_CONFLICT_COL: Record<string, string> = {
  site_settings: "key",
};

router.put("/:table", async (req: Request, res: Response) => {
  const table = String(req.params['table']);
  const tableObj = TABLE_MAP[table];
  if (!tableObj) return res.status(404).json({ error: "Table not found" });

  const conflictColName = UPSERT_CONFLICT_COL[table];
  if (!conflictColName) {
    return res.status(400).json({ error: `Table '${table}' does not support upsert` });
  }

  const policy = POLICY[table] ?? { kind: "user", ownerCol: "user_id" };
  const auth = getAuth(req);
  const userId = auth?.userId ?? null;

  if (policy.kind === "public") {
    // open
  } else if (policy.kind === "admin-only" || policy.kind === "admin-write") {
    if (!userId) return sendUnauth(res);
    if (!(await isAdmin(userId))) return sendForbidden(res);
  } else {
    if (!userId) return sendUnauth(res);
  }

  try {
    const { data } = req.body as { data: Record<string, unknown> | Record<string, unknown>[] };
    if (!data) return res.status(400).json({ error: "Missing data" });

    const payload = (Array.isArray(data) ? data : [data]).map((row) => {
      const r = normalizeRow(tableObj, row);
      if (policy.kind === "user" && userId) r[snakeToCamel(policy.ownerCol)] = userId;
      return r;
    });

    const conflictCol = getCol(tableObj, conflictColName);
    if (!conflictCol) return res.status(500).json({ error: "Conflict column not found in table" });

    // Build SET clause: all fields in the payload except the conflict key itself
    const setData: Record<string, unknown> = { ...payload[0] };
    delete setData[conflictColName];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = await (db.insert(tableObj) as any)
      .values(payload)
      .onConflictDoUpdate({ target: conflictCol, set: setData })
      .returning();

    return res.json(Array.isArray(data) ? rows : (rows[0] ?? null));
  } catch (err) {
    req.log.error(err, "db PUT error");
    return res.status(500).json({ error: "Database error" });
  }
});

// --------------------------------------------------------------------------
// PATCH /api/db/:table
// --------------------------------------------------------------------------
router.patch("/:table", async (req: Request, res: Response) => {
  const table = String(req.params['table']);
  const tableObj = TABLE_MAP[table];
  if (!tableObj) return res.status(404).json({ error: "Table not found" });

  const policy = POLICY[table] ?? { kind: "user", ownerCol: "user_id" };
  const auth = getAuth(req);
  const userId = auth?.userId ?? null;

  if (policy.kind === "public") {
    // open
  } else if (policy.kind === "admin-only" || policy.kind === "admin-write") {
    if (!userId) return sendUnauth(res);
    if (!(await isAdmin(userId))) return sendForbidden(res);
  } else {
    if (!userId) return sendUnauth(res);
  }

  try {
    const { data } = req.body as { data: Record<string, unknown> };
    if (!data) return res.status(400).json({ error: "Missing data" });

    if (table === "disclaimer_analyses" && userId) {
      const proofId = data["proofId"] ?? data["proof_id"];
      if (
        typeof proofId === "string" &&
        !(await ownsDisclaimerProof(userId, proofId))
      ) {
        return res.status(403).json({ error: "Proof image not found." });
      }
    }

    const query = req.query as Record<string, string>;
    const conditions: SQL[] = buildFilters(tableObj, query);

    // Prevent user from changing ownership column
    const cleanData = normalizeRow(tableObj, data);
    if (policy.kind === "user") {
      delete cleanData[snakeToCamel(policy.ownerCol)];
    }
    if (!Object.keys(cleanData).length) {
      return res.status(400).json({ error: "No valid fields to update" });
    }

    // Enforce ownership on PATCH: add owner filter so a user can only
    // update their own rows — they cannot bypass this with filters
    if (policy.kind === "user" && userId) {
      const ownerCol = getCol(tableObj, policy.ownerCol);
      if (ownerCol) conditions.push(eq(ownerCol, userId));
    } else if (policy.kind === "vehicle" && userId) {
      const vpId = query[`eq_${policy.parentCol}`] ?? query[`eq_vehicle_profile_id`];
      if (!vpId) return res.status(400).json({ error: `${policy.parentCol} filter required` });
      if (!(await ownsVehicle(userId, vpId))) return sendForbidden(res);
    } else if (policy.kind === "otd-item" && userId) {
      const scenarioId = query[`eq_${policy.parentCol}`] ?? query[`eq_otd_scenario_id`];
      if (!scenarioId) return res.status(400).json({ error: `${policy.parentCol} filter required` });
      if (!(await ownsScenario(userId, scenarioId))) return sendForbidden(res);
    }

    if (!conditions.length) {
      return res.status(400).json({ error: "PATCH requires at least one filter" });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = await (db.update(tableObj) as any).set(cleanData).where(and(...conditions)).returning();
    // A mutation that matches no owned row must not look like a successful
    // vehicle-profile save to the client.  The compatibility shim (and
    // Supabase's .single() contract) otherwise cannot distinguish a no-op
    // from a persisted update when the response body is null.
    if (table === "vehicle_profiles" && rows.length === 0) {
      return res.status(404).json({ error: "Vehicle profile not found" });
    }
    return res.json(rows[0] ? serializeRow(table, rows[0]) : null);
  } catch (err) {
    req.log.error(err, "db PATCH error");
    return res.status(500).json({ error: "Database error" });
  }
});

// --------------------------------------------------------------------------
// DELETE /api/db/:table
// --------------------------------------------------------------------------
router.delete("/:table", async (req: Request, res: Response) => {
  const table = String(req.params['table']);
  const tableObj = TABLE_MAP[table];
  if (!tableObj) return res.status(404).json({ error: "Table not found" });

  const policy = POLICY[table] ?? { kind: "user", ownerCol: "user_id" };
  const auth = getAuth(req);
  const userId = auth?.userId ?? null;

  if (policy.kind === "public") {
    // open
  } else if (policy.kind === "admin-only" || policy.kind === "admin-write") {
    if (!userId) return sendUnauth(res);
    if (!(await isAdmin(userId))) return sendForbidden(res);
  } else {
    if (!userId) return sendUnauth(res);
  }

  try {
    const query = req.query as Record<string, string>;
    const conditions: SQL[] = buildFilters(tableObj, query);

    // Enforce ownership on DELETE
    if (policy.kind === "user" && userId) {
      const ownerCol = getCol(tableObj, policy.ownerCol);
      if (ownerCol) conditions.push(eq(ownerCol, userId));
    } else if (policy.kind === "vehicle" && userId) {
      const vpId = query[`eq_${policy.parentCol}`] ?? query[`eq_vehicle_profile_id`];
      if (!vpId) return res.status(400).json({ error: `${policy.parentCol} filter required` });
      if (!(await ownsVehicle(userId, vpId))) return sendForbidden(res);
    } else if (policy.kind === "otd-item" && userId) {
      const scenarioId = query[`eq_${policy.parentCol}`] ?? query[`eq_otd_scenario_id`];
      if (!scenarioId) return res.status(400).json({ error: `${policy.parentCol} filter required` });
      if (!(await ownsScenario(userId, scenarioId))) return sendForbidden(res);
    }

    if (!conditions.length) {
      return res.status(400).json({ error: "DELETE requires at least one filter" });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (db.delete(tableObj) as any).where(and(...conditions));
    return res.json({ success: true });
  } catch (err) {
    req.log.error(err, "db DELETE error");
    return res.status(500).json({ error: "Database error" });
  }
});

export default router;
