# Build Log

## Day 1 — 2026-12-12

**Hours worked:** Not tracked reliably. The author should enter an accurate total from their own records before submission.

**Shipped today:**
- Set up the Next.js App Router, TypeScript, responsive landing page, and workload analyzer.
- Added multiple workload rows, browser persistence, Gemini plain English intake, Zod validation, inferred-field indicators, and manual entry fallback.
- Added the provider pricing catalog and deterministic cost engine for model downgrade, an assumed 20% routing split, caching, batch processing, and the assumed 20% committed capacity discount.
- Added the results view with monthly and annual savings, model alternatives, per-lever contributions, and public report presentation.
- Added Supabase server helpers and SQL for private leads, report payloads, rate limiting, and atomic daily Gemini budget reservations.
- Added report validation, server-side recalculation, public report URLs, dynamic social metadata, and optional Resend email delivery.
- Added automated cost, pricing, recommendation, intake-budget, and report-schema tests.
- Repaired the Analyze route after CI exposed a bad page replacement. Used CI logs to fix the React effect warning and subsequent type/test failures.
- Rechecked the provider catalog and removed obsolete model IDs, including Groq Qwen 3.6 27B.

**Learned:** The price page for a provider can change independently from a model's marketing name. Pricing, cache fees, batch rates, preview status, and retirement dates need separate checks. I also learned to rely on the committed GitHub revision and CI output rather than assuming a local copy is the same as the branch.

**Stuck on:** The account's existing Supabase project is used by another product, so it must not be reused. Optiq AI still needs its own Supabase project, credentials, and a live database smoke test. Real customer conversations, deployment, screenshots, video, and mobile Lighthouse results are also outstanding.

**Tomorrow:** Create and configure a separate Supabase project, apply the schema there, smoke test Gemini budget reservations and report privacy, then capture the real landing, analyzer, and public report screens. Record actual hours and shipped work in the next daily entry.

## Remaining daily entries

Days 2 to 6 must be added on the dates the work actually happens. Do not backdate commits or invent hours, shipped items, or days off. The repository currently records work on 2026-12-12 only; the five-distinct-day Git history requirement is not yet satisfied.
