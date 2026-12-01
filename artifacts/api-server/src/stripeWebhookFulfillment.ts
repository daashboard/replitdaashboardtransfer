import { db, purchasesTable } from "@workspace/db";

export interface CheckoutSessionPayload {
  id: string;
  payment_status: string;
  payment_intent?: string | { id: string } | null;
  metadata?: Record<string, string> | null;
  amount_total?: number | null;
  currency?: string | null;
}

/** Records an entitlement once; duplicate webhook and success-page calls are safe. */
export async function fulfillCheckoutSession(session: CheckoutSessionPayload): Promise<boolean> {
  if (session.payment_status !== "paid" || !session.metadata?.userId) return false;

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id ?? null;
  await db
    .insert(purchasesTable)
    .values({
      userId: session.metadata.userId,
      stripeSessionId: session.id,
      stripePaymentIntentId: paymentIntentId,
      productName: "Daashboard Access",
      amountPaid: (session.amount_total ?? 0) / 100,
      currency: session.currency ?? "usd",
      status: "completed",
    })
    .onConflictDoNothing();
  return true;
}