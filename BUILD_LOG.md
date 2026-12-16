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

## Day 4 — 2026-12-15

**Hours worked:** 0 hours (day off).

**Shipped today:** No project work.

**Learned:** No project work or new learning recorded.

**Stuck on:** None recorded for this day off.

**Tomorrow:** Resume project work and record only the tasks actually completed.

## Day 5 — 2026-12-16

**Hours worked:** Not reliably recorded.

**Shipped today:**
- Completed a final audit against the eight-page assignment brief. Verified all required root-level deliverable files, checked that all five RETRO responses meet the 150–400 word range, and checked that each recorded customer conversation is 150–300 words with at least three quotes. Corrected the pricing-source review date mismatch and clarified the production verification status in README.
- Reopened the original eight-page assignment brief and checked the repository against its exact deliverables and evaluation requirements.
- Compared `main` with `feat/neon-database-foundation`. The feature branch contains 14 unique commits across documentation files, but is 143 commits behind `main`. Its changes are older documentation rather than missing application functionality, so the branch was not merged.
- Verified the current `main` branch remains the repository default and reviewed the latest GitHub Actions result: dependency installation, npm audit, lint, TypeScript, all 85 tests across 13 files, and the production build passed.
- Refreshed the provider pricing review date to 2026-12-16 and added current Gemini 4 Carbon, Neon, and Hydrogen prices and qualitative task tiers after checking Google's official pricing and release notes.
- Added regression tests for the three current Gemini 4 models and updated the test inventory to 85 tests across 13 files.
- Added three interview notes to `CUSTOMER_CONVERSATIONS.md` from the details and direct quotes supplied by the author. Each note is within the required 150 to 300 word range.
- Reviewed the interview notes against the assignment criteria. Y.P. clarified that the role is in IT at TaskUs, not Quality Analyst. The exact designation still needs confirmation against the brief's target roles. A.G. is a full stack developer, but responsibility for the API bill across client projects still needs confirmation.
- Verified that the latest `main` commit has successful GitHub Actions and both Vercel deployment status checks. The deployment checks report completion; a direct live-domain response check could not be completed in this audit.

**Learned:** A branch should be merged based on its changes and current base, not simply because it exists. A green GitHub Actions build verifies the repository checks, but it does not prove that Vercel deployed the same commit.

**Stuck on:** Three interview notes are now recorded. The founder interview is described as out of pocket API use. The full stack developer's role matches the brief, but confirm that he pays or manages the client API bill. Y.P. clarified that the role is in IT at TaskUs, not Quality Analyst. Confirm the exact designation before deciding whether it fits the brief's target roles. The inspected Git history contains commits on three India calendar dates (2026-12-13, 2026-12-14, and 2026-12-16), below the five-day requirement. The latest Vercel status checks fail with `upgradeToPro=build-rate-limit`, so the latest code is not confirmed as deployed. The live custom-domain response still needs a manual browser check. The sixth project day has not yet occurred.

**Submission today:** Submit the repository with the outstanding interview eligibility, five-day Git history, and Vercel deployment limit disclosed. The live production URL points to the last confirmed deployment, not necessarily the latest `main` commit. Do not invent interviews or alter commit dates.

## Git history note

The build log uses India local dates (IST). GitHub stores commit timestamps in UTC. The inspected repository history contains commit timestamps on three UTC calendar dates (12, 13, and 16 December 2026), corresponding to three India calendar dates: 13, 14, and 16 December. This remains below the assignment's requirement of commits on at least five distinct calendar days. Commit dates will not be backdated or rewritten.

**Day 6 — 2026-12-17:** Not completed as of the submission date (16 December 2026). No work or hours are claimed for this day.
