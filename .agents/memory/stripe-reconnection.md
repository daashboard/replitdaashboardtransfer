---
name: Stripe reconnection
description: What to verify after disconnecting and reconnecting the project’s Stripe integration.
---

After reconnecting Stripe, do not assume the replacement development sandbox contains the prior product catalog. Verify the lifetime-access price endpoint before testing checkout, and seed the configured lifetime product when the sandbox is empty.

**Why:** Reconnecting the integration provisioned valid credentials and webhooks but no lifetime-access product, so checkout could not resolve an allowed price until the product was seeded.

**How to apply:** After any Stripe integration replacement, run the idempotent product seeding workflow, wait for webhook sync, then verify the price endpoint and unauthenticated checkout rejection before exercising authenticated checkout.

Replit exposes the attached Stripe connection to Agent but does not expose a second-sandbox creation action while that connection remains bound. A replacement must be started by deleting the existing Stripe integration in the Project Editor and integrating Stripe again.

**Why:** The integration inventory returns the existing `added` connection and the optional Stripe MCP entry, but no separate “create sandbox” operation.

**How to apply:** Treat sandbox replacement as a UI-level disconnect/reconnect operation; warn that the replacement sandbox starts with an empty Stripe catalog.