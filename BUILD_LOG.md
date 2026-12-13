# Build Log

This log records work that can be supported by the repository and development notes. Hours were not reliably tracked for the entries below, so they are marked honestly rather than estimated after the fact. Add one dated entry for every remaining day in the assignment window, including days off. Do not backdate commits or invent work.

## Day 1 — 2026-12-12

**Hours worked:** Not tracked reliably. Enter the actual total only if it can be reconstructed from personal records.

**Shipped today:**
- Established the Next.js App Router, TypeScript application, responsive landing page, and workload analyzer.
- Added multiple workload rows, browser persistence, plain English Gemini intake, Zod validation, inferred field indicators, and manual entry fallback.
- Added a provider pricing catalog and deterministic cost engine for model downgrade, an assumed 20% routing split, caching, batch processing, and the assumed 20% committed capacity discount.
- Added results with monthly and annual savings, model alternatives, per lever contributions, and public report presentation.
- Added server side report validation, cost recalculation, public report URLs, dynamic social metadata, and optional Resend delivery.
- Added database schema and automated tests for cost calculations, pricing, recommendations, intake limits, and report validation.
- Used CI feedback to repair the Analyze route and resolve lint, type, and test failures.

**Learned:** Provider model names, pricing, cache fees, batch rates, preview status, and retirement dates can change independently. A model's marketing name is not enough to validate a catalog entry. The exact committed GitHub revision and CI result are more reliable than assuming a local working copy matches the branch.

**Stuck on:** The initial persistence design needed to be separated from another product's existing database. A dedicated Optiq AI database and production smoke tests were still required. Real customer conversations, deployed screenshots, a demo recording, and mobile Lighthouse measurements also remained outstanding.

**Tomorrow:** Move the application to its dedicated Neon database, apply and verify the SQL schema, check the production health response, and run controlled intake and report tests. Capture actual hours and outcomes in the next entry.

## Day 2 — 2026-12-13

**Hours worked:** Not tracked reliably. Enter the actual total only if it can be reconstructed from personal records.

**Shipped today:**
- Completed the repository's database foundation migration to Neon PostgreSQL and aligned the server database helper, SQL schema, and API routes with the Neon implementation.
- Added persistent database backed rate limiting and atomic Gemini budget reservation and settlement.
- Confirmed that the deployed application and configured service health checks were responding. A health check confirms configuration and connectivity, not successful delivery by every external provider.
- Tested report saving. The report was saved and a public URL was returned, while Resend rejected delivery to a non owner recipient because the account was still using its restricted testing sender.
- Identified the report creation limit from the production response and code: five submissions per IP in a rolling one hour window. The expected HTTP 429 message is an abuse protection response, not a database failure.
- Updated README, architecture, prompt, go to market, unit economics, metrics, and landing copy documentation to match the Neon implementation and deployed product behavior.

**Learned:** Report persistence, email delivery, and rate limiting are separate parts of the request. A report can be committed successfully even when the email provider rejects delivery. A health endpoint is a useful configuration check, but a real end to end acceptance test is still needed.

**Stuck on:** Resend's test sender only permits delivery to the account owner's email. Sending to other recipients requires a verified sending domain and a sender address on that domain. The production report limit also means repeated test submissions from the same IP must be spaced out. Three real customer conversations, screenshots, a demo video, and mobile Lighthouse measurements remain outstanding.

**Tomorrow:** Verify the Resend domain and sender configuration when available, perform one controlled report save and inbox test after the rate limit window, record actual Gemini extraction evidence, and complete genuine user interviews and submission visuals.

## Remaining assignment days

The remaining daily entries have not been reconstructed from reliable records. Add the exact dates from the assignment window and write what actually happened, including `Hours worked: 0` and a reason for a day off where applicable. Do not copy the same work into multiple dates or create backdated Git commits to satisfy the calendar requirement.

The repository history currently needs a separate check against the assignment's requirement of commits on at least five distinct calendar days. This build log does not claim that requirement is satisfied.
