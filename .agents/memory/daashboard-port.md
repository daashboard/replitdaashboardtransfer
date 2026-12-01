---
name: Daashboard port — auth and data layer
description: How Supabase auth/data was replaced with Clerk + Replit Postgres in the Daashboard artifact.
---

# Daashboard: Supabase → Clerk + Postgres port

## Auth boundary
Clerk’s hosted sign-in and sign-up components are the sole authority for credentials, CAPTCHA, email verification, and password recovery. The legacy `/auth` path is only a beta-token gateway for old links.

**Why:** Duplicating Clerk’s credential lifecycle caused invalid payloads and fragile CAPTCHA/verification behavior.

**How to apply:** Send new entry points to `/sign-in` or `/sign-up`; preserve only safe in-app return paths. Keep the compatibility auth hook limited to current session state and sign-out.

## Beta access authorization
An available beta token and a beta entitlement are distinct states: claim access is recorded against the authenticated Clerk user, while public beta applications can only be submitted through a narrow validated endpoint.

**Why:** Generic public CRUD exposed applicant data, and treating a consumed token as inactive revoked access immediately after claiming.

**How to apply:** Keep beta reads, review, token issuance, and mutation behind server-side admin checks. Derive all beta identity from the Clerk session; never accept client-supplied user IDs or emails.

## Data layer (supabase shim)
- `artifacts/daashboard/src/integrations/supabase/client.ts` — implements a fluent `QueryBuilder` that routes all `.from(table).select/insert/update/delete` calls to `GET/POST/PATCH/DELETE /api/db/:table` on the Express API server.
- Also shims `.rpc()` → `/api/rpc/:name`, `.functions.invoke()` → `/api/fn/:name`, and authenticated private uploads through App Storage.

Drizzle-facing write payloads use schema property names, which may be camelCase even when Supabase-era callers use snake_case database column names. Generic URL filters must resolve both forms. Vehicle-profile generic reads and mutations must return the same snake_case contract as the dedicated creation endpoint; related dealership rows also need snake_case for the editor.

Mutation chains have Supabase semantics: `.select()` after `.insert()`, `.update()`, or `.upsert()` requests the returned rows and must never convert the operation back into a read.

Vehicle-profile creation must use its dedicated authenticated endpoint, with an atomic insert plus owner-scoped read-back. Authenticated API reads must not be browser- or intermediary-cached.

Ignition Index progress must use its authenticated merge endpoint, which initializes a missing profile and confirms the merged topic/tool arrays transactionally.

**Why:** A profile reset first failed because `user_id` was not resolved as a filter, then failed again because snake_case update keys produced an empty Drizzle `SET` clause. Vehicle creation later falsely reported success because `.insert().select()` issued a GET instead of a POST, while cached 304 profile reads could keep the dashboard stale even after a write. Generic profile reads also returned camelCase Drizzle property names while the editor read snake_case, making persisted values disappear after reload. Ignition completion updates silently affected zero rows when a user's profile record did not yet exist.

**How to apply:** Keep vehicle creation and Ignition progress off the generic fluent shim. For other shim-backed reads or writes, verify the HTTP verb, cache behavior, filter mapping, affected-row result, returned shape, and Drizzle property names. In particular, keep profile GET and PATCH responses aligned with the creation response. Cover mutation chains with request-method regression tests.

## API server
- `artifacts/api-server/src/app.ts` — mounts `clerkProxyMiddleware` + `clerkMiddleware` before body parsers.
- `artifacts/api-server/src/routes/db.ts` — generic CRUD handler for all 30+ tables; builds Drizzle queries from URL params (eq_, neq_, gte_, lte_, is_, in_, ilike_).
- `artifacts/api-server/src/routes/rpc.ts` — Supabase RPC replacements and aggregate admin analytics.
- `artifacts/api-server/src/routes/functions.ts` — edge-function replacement routes and authenticated feature handlers.

## Database schema
- All 30+ tables in `lib/db/src/schema/` using Drizzle ORM + Replit Postgres.
- `pnpm --filter @workspace/db run push` applied the schema.

## Stripe paywall (added)
- APR vs. Rebate Evaluator (`/daashboard/apr-vs-rebate`) is gated behind `FeaturePaywall` + `useHasPurchased`.
- `create-payment` POST `/api/fn/create-payment` — creates Stripe Checkout Session, returns `{url}`.
- `verify-payment` POST `/api/fn/verify-payment` — retrieves session, writes to `purchasesTable` on paid status.
- `useHasPurchased` checks `purchasesTable` for `status=completed` or `has_beta_access` RPC. Admins bypass.
- See `stripe-quirks.md` for credential and migration issues.

**Why:** Keeping react-router-dom (not wouter) because the app uses it across 40+ pages. Clerk is mounted at app root so all Clerk hooks work anywhere in the tree.
