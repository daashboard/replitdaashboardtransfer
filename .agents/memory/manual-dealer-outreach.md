---
name: Manual dealer outreach
description: The selected first-release approach for sending quote requests to dealerships.
---

The initial Deal Room release uses editable, per-dealer message drafts that shoppers copy or open in their own email app. The app does not connect to or send/read from a mailbox; dealer replies and quote details are entered manually.

**Why:** The user does not have Google OAuth and selected manual copy-and-send as the outreach approach.

**How to apply:** Do not make mailbox OAuth a launch dependency or request OAuth credentials for this feature. Keep message review and sending under the shopper's control. Add a provider integration only after the user explicitly asks for it.
