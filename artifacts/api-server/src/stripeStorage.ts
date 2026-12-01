import { sql } from "drizzle-orm";
import { db } from "@workspace/db";

/** Read-only queries against Stripe's connector-managed schema. */
export class StripeStorage {
  async getLifetimeAccessPrice(): Promise<{ priceId: string; unitAmount: number } | null> {
    const result = await db.execute(sql`
      SELECT pr.id AS price_id, pr.unit_amount
      FROM stripe.products p
      JOIN stripe.prices pr ON pr.product = p.id
      WHERE p.metadata->>'type' = 'lifetime_access'
        AND p.active = true AND pr.active = true AND pr.type = 'one_time'
      ORDER BY pr.unit_amount ASC
      LIMIT 1
    `);
    const row = result.rows[0] as { price_id: string; unit_amount: number } | undefined;
    return row ? { priceId: row.price_id, unitAmount: row.unit_amount } : null;
  }
}

export const stripeStorage = new StripeStorage();