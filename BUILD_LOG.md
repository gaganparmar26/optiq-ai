# Build Log

Hours were not tracked reliably. No hours are invented in this log. Entries below are limited to work and Git activity that can be corroborated from the repository history and current project state.

## Day 1 — 2026-12-12

**Hours worked:** Not tracked reliably.

**Shipped today:**
- Set up the Next.js App Router, TypeScript, landing page, and multi workload analyzer.
- Added browser persistence, Gemini plain English intake, Zod validation, inferred field indicators, and manual fallback.
- Added provider pricing data and a deterministic cost engine for model downgrade, assumed 20% routing, prompt caching, batch processing, and the assumed 20% committed capacity discount.
- Added the results view, monthly and annual savings, model alternatives, savings contribution chart, and public report page.
- Added the Neon PostgreSQL schema and server only database access for AI spend reservations, IP rate limiting, public reports, and private leads.
- Added report validation, server side cost recalculation, unique public report URLs, dynamic social previews, and optional Resend email delivery.
- Added automated tests for pricing, cost calculations, AI intake, budget safety, recommendations, report payload privacy, report schemas, and storage.

**Learned:** Pricing is more than an input and output token rate. Cache read/write prices, batch eligibility, context thresholds, preview status, and provider model identifiers all affect a useful estimate. The committed Git revision and CI result are the source of truth when local files differ.

**Stuck on:** Production database configuration, real user interviews, screenshots, a demo recording, and mobile Lighthouse measurements still needed verification.

**Tomorrow:** Verify the production Neon connection and spend guard, run a live AI extraction test, and document integration failures before adding more features.

## Day 2 — 2026-12-13

**Hours worked:** Not tracked reliably.

**Shipped today:**
- Diagnosed and corrected the production Neon connection target. The health endpoint subsequently reported a healthy database, required tables, spend reservation function, and permissions.
- Smoke tested the Neon reservation and settlement functions with a small reservation and settled the test reservation.
- Fixed Gemini output normalization and strengthened the extraction prompt after production validation rejected an AI response. Added regression tests for common task and quality aliases, numeric strings, percentage strings, snake case keys, and omitted unknown fields.
- Confirmed the user could complete production Gemini workload extraction after the validation changes.
- Added a branded responsive report email with a plain text alternative and intent specific wording for report, price update, and capacity request emails.
- Removed the unused OpenAI SDK dependency and unused benchmark registry.
- Reduced public health endpoint details so it reports service readiness without exposing database identifiers or raw SQL errors.
- Refreshed Google and Mistral catalog entries against their official pricing pages and added regression tests.
- Corrected README and architecture documentation to describe the deployed Vercel application and Neon implementation rather than the removed Supabase setup.

**Learned:** A configured environment variable does not prove it points to the intended database. Health checks need to exercise the connection. Model output also needs normalization at the trust boundary without turning missing information into fabricated values. Provider pricing can include effective dates; the calculator must use the rate valid on the date of the estimate.

**Stuck on:** Three genuine customer interviews, three real product screenshots, the demo video, Lighthouse measurement, a full production report/email acceptance test, and the remaining assignment window evidence are not complete. A recurring price monitoring job is not implemented.

**Tomorrow:** Verify the production report and email flow, collect the mobile Lighthouse result, and record any remaining issues instead of treating a successful API response as proof that the full journey works.

## Day 3 — 2026-12-14

**Hours worked:** Not tracked reliably.

**Shipped today:**
- Changed the GitHub repository default branch to `main`, then verified the repository metadata reports `main` as the default.
- Added the mobile PageSpeed Insights report link and its reported scores and lab metrics to `evidence/05-lighthouse-mobile.md`; linked the evidence from README. No screenshot file was fabricated.
- Added four genuine production screenshots to the README and linked the recorded product demo video.
- Reworked the analyzer workload form into three clearly separated groups with explanatory field text, a distinct workload card, and a more visible add workload action. Kept the existing calculation and saved form state behavior intact.
- Simplified the form labels and examples for people who are not familiar with AI billing terms. Moved repeat traffic and delayed processing percentages into a collapsed optional section, and allowed users to calculate without filling those advanced fields.
- Rechecked model status and price data against provider documentation. Removed deprecated Gemini 3.5 Flash and Mistral Medium 3.5 from new model choices, removed unsupported Mistral cache savings, and added regression coverage for deprecated recommendation exclusion.
- Ran a manual production acceptance flow: submitted a workload and received cost analysis results, saved a report, opened its public report URL, saved a price drop request, and triggered the confirmation email.
- I confirmed that the confirmation email arrived in my inbox. Resend's UI also reported that it accepted the email for delivery.
- Updated `TESTS.md` with the user confirmed production checks and the PageSpeed report details.
- I reviewed the ten manual accessibility items shown in PageSpeed Insights and checked the related flows. The interactions I tested were working.
- Compared `main` with `feat/neon-database-foundation` against their merge base. The feature branch's 14 unique commits changed documentation only; those versions are older than the production evidence and pricing corrections already on `main`, so no application code was merged from it.
- Upgraded ESLint from the unsupported v9 line to v10.17.0, regenerated the lockfile on a clean GitHub Actions runner, and merged the change after the full CI workflow passed.

**Learned:** A successful report save, public URL, and email delivery are separate checks. Resend acceptance alone does not guarantee inbox placement, so actual receipt was confirmed separately. A Lighthouse score of 100 does not remove the need for manual accessibility review.

**Stuck on:** Three genuine customer interviews remain outstanding. Automatic price monitoring is not active. The repository also needs commits on additional real calendar dates to meet the assignment's five day history requirement.

**Next:** Complete the interviews, record only what participants actually say, and continue any remaining project work on the dates it is performed.

## Git history note

The build log uses India local dates (IST). GitHub stores commit timestamps in UTC, so a commit made shortly after midnight in India can appear on the previous UTC date. The inspected repository history contains commits on two UTC calendar dates, 12 and 13 December 2026. In India local time those commits fall on 13 and 14 December. This is below the assignment's five distinct calendar day requirement. The history will not be backdated or rewritten to imitate activity.
