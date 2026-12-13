# Automated Tests

## Run locally

From the repository root:

```bash
npm ci
npm run test
```

For verbose test names and individual file reporting:

```bash
npm run test -- --reporter=verbose
```

## Recorded suite status

The latest repository documentation records **81 automated tests across 13 test files**. The test inventory below lists the test modules that have been directly verified in the repository during this documentation review. Before final submission, compare the verbose Vitest output with this list and add the exact paths and coverage for the remaining three test files. Do not treat an older test count as current.

## Verified test modules

### Cost engine

File: `src/lib/__tests__/cost-engine.test.ts`

Covers input and output token arithmetic, cache read and write costs, eligible batch discounts, committed capacity discounts, annual savings, no double counting between batch and commitment, savings breakdown reconciliation, model downgrade selection, the assumed 20% routing scenario, mutual exclusion of downgrade and routing, Google provider alias handling, and Claude Haiku long context pricing.

The suite must continue to include at least five cost engine tests, including the explicit regression test that proves batch traffic does not also receive the committed capacity discount.

### Pricing catalog

File: `src/lib/__tests__/pricing-catalog.test.ts`

Covers provider and model identifier lookup, published input and output rates, cached input prices, batch rates, model status, long context pricing, aliases, and source/date requirements for catalog entries. These tests protect the stored snapshot; they do not replace checking official provider pricing pages.

### Recommendation engine

File: `src/lib/__tests__/recommendation-engine.test.ts`

Covers invalid current costs, the three alternative limit, task tier and quality requirement filtering, economical model eligibility, Preview model exclusion, and cost ordering.

### Workload schema

File: `src/lib/__tests__/workload-schema.test.ts`

Checks valid workload data and rejects invalid numeric values or unsupported task types.

### AI response schema

File: `src/lib/__tests__/ai-intake-schema.test.ts`

Validates structured extraction, rejects out of range percentages and invalid task or quality values, and preserves unknown values as null. This provides multiple regression cases for validating LLM output.

### Gemini intake budget

File: `src/lib/__tests__/intake-budget.test.ts`

Covers conservative reservation bounds, UTF 8 request byte length, actual usage costing, thinking token billing, missing usage metadata, and negative usage.

### Public report payload

File: `src/lib/__tests__/report-payload.test.ts`

Checks server generated report totals, exclusion of personal lead fields from public payloads, retained pricing assumptions, and rejection of unknown catalog references.

### Report request schema

File: `src/lib/__tests__/report-schema.test.ts`

Checks valid lead information, invalid email, invalid spend band or intent, and rejection of unknown request fields.

### Server security

File: `src/lib/__tests__/server-security.test.ts`

Checks required Neon and hash secret configuration, stable IP hashing without exposing the raw address, and fail closed behavior when the hash secret is missing or too short.

### Report persistence

File: `src/lib/__tests__/report-storage.test.ts`

Checks that public report data and private lead fields are written through one Neon database function and that persistence fails closed if the database does not return a public report ID.

## Continuous integration

The GitHub Actions workflow at `.github/workflows/ci.yml` runs on pushes and pull requests targeting `main`:

```bash
npm ci
npm run lint
npx tsc --noEmit
npm run test
npm run build
```

## Acceptance checks not covered by unit tests

These require a configured deployment and real external services:

- Apply `neon/schema.sql` to the dedicated Optiq AI Neon database and verify the health endpoint.
- Make one controlled Gemini extraction request and confirm extracted fields are editable and inferred values are marked.
- Save a report, open its public URL in a separate browser session, and verify that email and company details are absent from the public payload.
- Verify Resend delivery to an inbox using a verified sending domain. A report save does not prove email delivery.
- Test the report endpoint's five submissions per IP per hour limit and confirm that the sixth request is rejected with HTTP 429.
- Run mobile Lighthouse and record the actual Performance, Accessibility, and Best Practices scores.
- Recheck official provider prices before relying on the catalog for a real purchase.

Unit tests, CI checks, and production acceptance tests prove different things. Do not report an external acceptance check as passed merely because the related unit test is green.
