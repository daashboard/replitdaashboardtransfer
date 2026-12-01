/**
 * Work around deployments where stripe-replit-sync's bundled migration runner
 * cannot locate its SQL files. This never writes application data; it only
 * creates the connector-managed stripe schema when its accounts table is absent.
 */
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { pool } from "@workspace/db";

const LOCK_ID = "-8525285245963000605";

export async function ensureStripeSchemaIfNeeded(log: (message: string) => void): Promise<void> {
  const require = createRequire(import.meta.url);
  const packageEntry = require.resolve("stripe-replit-sync");
  const migrationsDirectory = join(packageEntry, "..", "migrations");
  if (!existsSync(migrationsDirectory)) {
    throw new Error(`stripe-replit-sync migrations directory not found: ${migrationsDirectory}`);
  }

  const client = await pool.connect();
  try {
    await client.query(`SELECT pg_advisory_lock(${LOCK_ID})`);
    const existing = await client.query<{ table_name: string }>(`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'stripe' AND table_name IN ('accounts', '_migrations')
    `);
    const existingTables = new Set(existing.rows.map((row) => row.table_name));
    if (existingTables.has("accounts") && existingTables.has("_migrations")) return;

    const files = (await readdir(migrationsDirectory))
      .filter((file) => file.endsWith(".sql"))
      .sort();
    if (files.length === 0) throw new Error("No Stripe schema migration files were found.");

    const needsSchema = !existingTables.has("accounts");
    await client.query("CREATE SCHEMA IF NOT EXISTS stripe");
    await client.query(`
      CREATE TABLE IF NOT EXISTS stripe._migrations (
        id integer PRIMARY KEY,
        name varchar(100) UNIQUE NOT NULL,
        hash varchar(40) NOT NULL,
        executed_at timestamp DEFAULT current_timestamp
      )
    `);
    for (const file of files) {
      const match = /^(\d+)[-_]?(.*)\.sql$/i.exec(file);
      if (!match) throw new Error(`Unexpected Stripe migration filename: ${file}`);
      const id = Number(match[1]);
      const name = match[2] || file;
      const migration = await readFile(join(migrationsDirectory, file), "utf8");
      await client.query("BEGIN");
      try {
        if (needsSchema) await client.query(migration);
        const hash = createHash("sha1").update(file + migration, "utf8").digest("hex");
        await client.query(
          `INSERT INTO stripe._migrations (id, name, hash)
           VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
          [id, name, hash],
        );
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
    log("Applied fallback Stripe schema migrations");
  } finally {
    await client.query(`SELECT pg_advisory_unlock(${LOCK_ID})`);
    client.release();
  }
}