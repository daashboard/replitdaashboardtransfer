import Stripe from "stripe";

async function getStripeSecretKey(): Promise<string> {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const token = process.env.REPL_IDENTITY
    ? `repl ${process.env.REPL_IDENTITY}`
    : process.env.WEB_REPL_RENEWAL
      ? `depl ${process.env.WEB_REPL_RENEWAL}`
      : undefined;
  if (!hostname || !token) {
    throw new Error("Stripe is not configured. Connect Stripe in the Replit Integrations tab.");
  }
  const response = await fetch(
    `https://${hostname}/api/v2/connection?include_secrets=true&connector_names=stripe`,
    { headers: { Accept: "application/json", X_REPLIT_TOKEN: token }, signal: AbortSignal.timeout(10_000) },
  );
  if (!response.ok) throw new Error(`Failed to fetch Stripe connector credentials: ${response.status}`);
  const data = (await response.json()) as {
    items?: Array<{ settings?: { secret?: string } }>;
  };
  const secret = data.items?.[0]?.settings?.secret;
  if (!secret) throw new Error("Stripe is not configured. Connect Stripe in the Replit Integrations tab.");
  return secret;
}

export async function getUncachableStripeClient(): Promise<Stripe> {
  return new Stripe(await getStripeSecretKey());
}