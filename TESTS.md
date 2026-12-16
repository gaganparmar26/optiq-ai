# Automated Tests

Run the complete suite from the repository root:

```bash
npm ci
npm run test
```

The current suite contains **85 automated tests across 13 test files**.

## Cost engine — 16 tests

File: `src/lib/__tests__/cost-engine.test.ts`

Covers Google provider alias resolution; input and output token arithmetic; prompt cache read and write math; batch eligibility; the assumed 20% committed discount; nonnegative annual savings; no batch and commitment double count; savings contributions and reconciliation; balanced model downgrade; assumed 20% routing when it is cheaper; mutual exclusion of downgrade and routing; and Claude Haiku standard and long context pricing.

This includes the required test proving that batch traffic does not also receive the committed capacity discount.

## Pricing catalog — 21 tests

File: `src/lib/__tests__/pricing-catalog.test.ts`

Covers OpenAI rates, Groq GPT OSS rates, Qwen Preview status, Google provider alias resolution, Gemini Flash and Preview rates, historical handling of the deprecated Gemini 3.5 Flash identifier, Gemini 4 Carbon, Neon, and Hydrogen standard and batch rates, Mistral pricing and aliases, Ministral identifiers and the exclusion of cache savings where no cached rate is published, Claude Haiku context pricing, and source/date/positive rate requirements for catalog entries.

These tests protect the dated price snapshot. They do not replace checking the provider pricing pages before a purchase or contract.

## Recommendation engine — 7 tests

File: `src/lib/__tests__/recommendation-engine.test.ts`

Checks invalid current costs, the three alternative limit, task tier and quality requirement filtering, economical model eligibility, Preview model exclusion, deprecated model exclusion, and cost ordering.

## Workload schema — 2 tests

File: `src/lib/__tests__/workload-schema.test.ts`

Checks a valid workload and rejects negative request counts or invalid task types.

## AI response schema — 7 tests

File: `src/lib/__tests__/ai-intake-schema.test.ts`

Checks valid structured extraction, out of range percentages, invalid task and quality values, unknown values as null, common Gemini task and quality wording, numeric strings and snake case field aliases, and missing fields normalized to null.

## Gemini intake budget — 6 tests

File: `src/lib/__tests__/intake-budget.test.ts`

Checks conservative reservation bounds, UTF 8 request byte length, actual usage costing, thinking token billing, missing usage metadata, and negative usage.

## Public report payload — 4 tests

File: `src/lib/__tests__/report-payload.test.ts`

Checks server generated totals, exclusion of personal lead fields from public payloads, pricing assumptions, and rejection of unknown catalog references.

## Report request schema — 4 tests

File: `src/lib/__tests__/report-schema.test.ts`

Checks valid lead details, invalid email, invalid spend band or lead intent, and rejection of unknown request fields.

## Report storage — 2 tests

File: `src/lib/__tests__/report-storage.test.ts`

Checks parameterized Neon persistence and handling of missing public report IDs.

## Public report reads — 6 tests

File: `src/lib/__tests__/public-reports.test.ts`

Checks public report ID validation, safe public payload retrieval, and rejection of invalid or malformed public report requests.

## Report email — 4 tests

File: `src/lib/__tests__/report-email.test.ts`

Checks branded report ready email content, plain text fallback, accurate price alert and capacity request wording, and HTML escaping of embedded URLs.

## Server security — 3 tests

File: `src/lib/__tests__/server-security.test.ts`

Checks server configuration requirements and HMAC IP hashing behaviour.

## Resend rejection handling — 3 tests

File: `src/lib/__tests__/resend-error.test.ts`

Checks the Resend test sender restriction, verified sending domain guidance, preservation of ordinary provider error text, recipient address masking, and newline sanitization.

## CI

`.github/workflows/ci.yml` runs on pushes and pull requests targeting `main`:

```bash
npm ci
npm run lint
npx tsc --noEmit
npm run test
npm run build
```

## Integration checks and remaining evidence

- The production Neon readiness endpoint was verified as healthy. The configured AI intake spend reservation and settlement functions were also smoke tested.
- I confirmed that production Gemini workload extraction works after the schema normalization fix.
- Manual production acceptance on 2026-12-14: I entered a workload and reviewed its cost and optimization results, saved the report, opened its public URL, submitted a price drop request, and confirmed that the email arrived in my inbox. Resend also accepted the message for delivery.
- The mobile PageSpeed Insights report shared on 2026-12-14 reported Performance 100, Accessibility 100, Best Practices 100, and SEO 100. The report link and lab metrics are recorded in `evidence/05-lighthouse-mobile.md`. I reviewed the ten manual accessibility items shown in the report and checked the related flows. This is a manual spot check, not a full screen reader or device compatibility audit.
- These production and accessibility checks were completed manually. They are author reported checks, not automated regression tests. The public report URL used in this run was `https://optiq-ai-platform.vercel.app/r/d15616ba-dd67-440f-9ff5-61d2931acd8c`.
- Three interview notes are recorded in `CUSTOMER_CONVERSATIONS.md`. The founder and full stack developer roles match the assignment's target roles, but confirm that the developer pays or manages the client API bill. Y.P. clarified that the role is in IT at TaskUs, not Quality Analyst. Confirm the exact designation before deciding whether it fits the listed developer or engineering lead roles.
- Price update requests are stored as lead intent. Recurring price monitoring and automatic change notifications are not implemented; the assignment lists price change alerts as a bonus rather than a required MVP feature.
