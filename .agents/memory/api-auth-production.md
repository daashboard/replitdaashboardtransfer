---
name: API auth in production
description: The supabase shim's getAuthHeaders() must send an explicit Clerk Bearer token — cookie-only auth does not reliably reach the API server through Replit's production proxy.
---

# API auth in production

## The rule
`getAuthHeaders()` in `artifacts/daashboard/src/integrations/supabase/client.ts` must fetch and return `Authorization: Bearer <token>` using `window.Clerk.session.getToken()`. Both `QueryBuilder._execute()` and `rpcShim()` call it, so fixing it fixes all API calls.

**Why:** In Replit's production deployment, the frontend and API server run on the same domain but behind a proxy. Clerk session cookies are not reliably forwarded to the API server — `@clerk/express`'s `getAuth(req)` returns null userId, causing all authenticated endpoints to return 401. The fix is to always send the Bearer token in the Authorization header, which proxies forward unconditionally.

**How to apply:** If any API endpoint starts returning 401 in production for logged-in users, the first thing to check is whether `getAuthHeaders()` is actually returning a token. The `window.Clerk` singleton is available after `ClerkProvider` mounts; `session.getToken()` returns the short-lived JWT.

## Symptom pattern
- Works in dev (cookies forwarded from localhost to localhost)
- Fails in production (Replit proxy strips or doesn't forward cookies)
- Endpoint returns 200 with `false` (if it handles null userId as unauthenticated) or 401 (if it guards explicitly)
- No 500 errors — the auth plumbing runs but extracts null
