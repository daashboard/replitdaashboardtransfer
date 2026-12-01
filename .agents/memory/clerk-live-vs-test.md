---
name: Clerk live vs test environment — user ID mismatch
description: Replit automatically swaps pk_test_/sk_test_ for pk_live_/sk_live_ when publishing. Dev and production user stores are completely separate — user IDs differ across environments.
---

# Clerk live vs test environment — user ID mismatch

## The rule
Never hard-code a Clerk user ID obtained from the dev/test environment into production data. The same email address has a completely different `user.id` in the live Clerk environment used by the published app.

**Why:** Replit-managed Clerk provisions two isolated environments automatically. The dev workspace uses test keys (`pk_test_...` / `sk_test_...`) and the published app uses live keys (`pk_live_...` / `sk_live_...`). User stores are entirely separate — an account created or listed via the test environment will not exist (or will have a different ID) in the live environment.

**How to apply:**
- When bootstrapping admin access or any user-ID-based data in production, always resolve the user ID by **email** at runtime using the server-side `clerkClient` (which has the correct environment's secret key injected by Replit) rather than inserting a hard-coded test-environment ID.
- Use `INITIAL_ADMIN_EMAIL` (email-based lookup) instead of `INITIAL_ADMIN_USER_ID` (hardcoded ID) for the bootstrap function — the live secret key is set automatically in production, so `clerkClient.users.getUserList({ emailAddress: [email] })` resolves the correct live user ID.
- Listing Clerk users from the dev shell (`curl /v1/users` with `CLERK_SECRET_KEY`) only shows test-environment users. To find a live-environment user ID, either run server-side code in production or look at the `is_admin` debug log after the user signs in on the published app.
