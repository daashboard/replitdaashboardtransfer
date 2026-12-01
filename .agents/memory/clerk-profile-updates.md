---
name: Clerk profile updates
description: Why Daashboard routes first-name and last-name changes through the API server.
---

Update Clerk-owned name fields through an authenticated API endpoint using Clerk's backend user client. Do not call the browser user's update method for first-name or last-name changes in this project.

**Why:** The managed Clerk browser endpoint rejects otherwise type-valid name updates with HTTP 422 and reports that first name is not a valid parameter. The backend user API accepts the supported update shape.

**How to apply:** For future editable Clerk identity fields, authenticate the request with the current user's Clerk token, derive the target user ID from server auth, validate inputs server-side, and refresh the browser user after the backend update succeeds.