import { getUncachableStripeClient } from "./stripeClient";

async function main() {
  const stripe = await getUncachableStripeClient();
  const existing = await stripe.products.search({
    query: "metadata['type']:'lifetime_access' AND active:'true'",
    limit: 2,
  });
  if (existing.data.length > 1) {
    throw new Error("More than one active lifetime access product exists.");
  }
  const product = existing.data[0] ?? await stripe.products.create({
    name: "Daashboard Lifetime Access",
    description: "One-time payment for lifetime access to Daashboard premium tools.",
    metadata: { type: "lifetime_access" },
  });
  const prices = await stripe.prices.list({ product: product.id, active: true, type: "one_time", limit: 1 });
  const price = prices.data[0] ?? await stripe.prices.create({
    product: product.id,
    unit_amount: 1000,
    currency: "usd",
  });
  if (product.default_price !== price.id) {
    await stripe.products.update(product.id, { default_price: price.id });
  }
  console.log(`Lifetime access product ready: ${product.id}; price: ${price.id}`);
}

main().catch((error: unknown) => {
  console.error("Error seeding Stripe products:", error);
  process.exit(1);
});