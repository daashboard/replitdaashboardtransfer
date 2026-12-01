---
name: PDF logo asset handling
description: Constraint for loading branded images into browser canvas during PDF export.
---

Canvas-based PDF exports must use a bundled static image URL when loading the brand mark into an `Image` and canvas. Do not use the runtime asset-manifest URL for this path.

**Why:** In the Replit preview, runtime asset-manifest URLs can resolve to the SPA HTML fallback instead of image bytes. The image load then fails and aborts PDF generation.

**How to apply:** Import an existing static image file so Vite emits a public URL, preserve its native aspect ratio when embedding it in a PDF, and use that URL for the canvas conversion.