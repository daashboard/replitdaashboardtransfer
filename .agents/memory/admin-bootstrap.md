---
name: Admin bootstrap
description: Dev and prod databases are separate. The user_roles admin rows must exist in both. INITIAL_ADMIN_USER_ID env var seeds the first admin on startup when the table is empty.
---

# Admin bootstrap

## The rule
Never assume a DB row inserted in development exists in production. The two databases are completely separate. Admin grants made via the AdminAccessManager UI or direct SQL in dev have no effect on production.

**Why:** Replit provisions separate PostgreSQL instances for development and production. Any data (including `user_roles`) must be seeded independently in each environment.

**How to apply:**
- To bootstrap the first admin in production: set `INITIAL_ADMIN_USER_ID=<clerk_user_id>` as a production env var and republish. The `bootstrapFirstAdmin()` function in `artifacts/api-server/src/index.ts` inserts the row on startup if `user_roles` is empty.
- After the first admin exists, use the AdminAccessManager UI (`/admin`) to grant additional admins — it calls `POST /api/rpc/grant_admin_access` which looks up users via Clerk API.
- `INITIAL_ADMIN_USER_ID` is idempotent (skips if any admin exists) so it's safe to leave set as a fallback.

## CLERK_SECRET_KEY requirement
`grant_admin_access` looks up users by email via Clerk's API. It requires a valid Clerk Backend API key (`sk_test_...` or `sk_live_...`) in `CLERK_SECRET_KEY`. If this secret has the wrong value, the email lookup returns Unauthorized and the grant silently fails.

## Production user_roles state (as of 2026-08-21)
- `user_3IDnaPsYBeubv8CSQW7bGuYfE5W` (hello@daashboard.ai) — admin ✓
- `user_3ICVeymh1HOWdTomCUaHf43DEYP` — admin in DEV only, not yet in production
