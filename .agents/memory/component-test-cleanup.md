---
name: Component test cleanup
description: Why sequential React component tests can retain earlier rendered trees in this workspace
---

In multi-case React component tests using Vitest here, call `cleanup()` in `afterEach` when queries should only target the current render.

**Why:** A sequential component test found buttons from the previous case still in the document, making a unique role query ambiguous. The environment did not automatically unmount that earlier render.

**How to apply:** When writing multiple UI test cases in one file, explicitly unmount after each case and restore mocked browser globals to avoid cross-case state contamination.