---
name: Private direct uploads
description: Security convention for sensitive files uploaded directly to App Storage.
---

Sensitive direct uploads must have a server-side pending record tied to the authenticated requester before a signed URL is issued. Their storage namespace must deny reads while ACL metadata is absent, and only that pending owner may claim the object and apply its private owner ACL.

**Why:** A high-entropy object path is not authorization. A direct PUT creates a window where another account could claim or read an ACL-less object, and abandoned uploads can otherwise remain exposed.

**How to apply:** Use this pattern for proof, identity, finance, or other private uploads. Validate actual file signatures server-side, expire and delete unclaimed objects, and make deletion idempotent across storage/DB partial failures.