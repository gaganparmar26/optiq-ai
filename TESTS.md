# Automated Tests

Run the suite from the repository root:

    npm ci
    npm run test

## Current test inventory

There are 59 automated tests across eight files.

### Cost engine — 16 tests

File: `src/lib/__tests__/cost-engine.test.ts`

- Google Gemini provider alias resolves to Google pricing.
- Input and output token cost calculations.
- Prompt caching savings, including cache reads and writes.
- Batch pricing applies only to eligible traffic.
- Committed capacity uses the stated 20% assumption.
- Annual savings never become negative.
- Batch traffic does not receive the commitment discount as well.
- Each optimization lever is reported separately.
- The savings breakdown adds up to total estimated savings.
- A cheaper documented balanced model can be selected.
- The 20% routing scenario is used when it is cheaper than a full downgrade.
- Full downgrade and routing are never applied to the same workload.
- Claude Haiku standard pricing is used at exactly 100,000 input tokens.
- Claude Haiku long context pricing applies above 100,000 input tokens.

### Pricing catalog — 17 tests

File: `src/lib/__tests__/pricing-catalog.test.ts`

Checks GPT 6 Luna and GPT 6.3 Astra rates; Groq GPT OSS 20B and 120B rates; Qwen 3.8 Preview price and exclusion; Google provider alias; Gemini 3.1 Pro Preview standard and long context rates; Gemini 3.6 and 3.5 Flash rates; rejection of the superseded Gemini 3.8 catalog entry; Mistral model aliases; Ministral 3B, 8B and 14B IDs; Claude Haiku standard and long context rates; GPT 6.1 Terra; Claude Fable 5.2; and a source URL, check date, and valid token rates for every catalog entry.

These tests protect the stored price snapshot. They do not replace checking official provider pricing before a real purchasing decision.

### Recommendation engine — 6 tests

File: `src/lib/__tests__/recommendation-engine.test.ts`

Checks invalid current costs, the three alternative limit, quality requirement filtering, allowance of economical models only for the cheapest requirement, exclusion of Preview models without a task tier, and ascending cost order.

### Workload schema — 2 tests

File: `src/lib/__tests__/workload-schema.test.ts`

Checks valid workload input and rejects negative request counts or invalid task types.

### AI response schema — 4 tests

File: `src/lib/__tests__/ai-intake-schema.test.ts`

Checks valid structured extraction, out of range percentages, invalid task and quality values, and unknown values represented as null.

### Gemini intake budget — 6 tests

File: `src/lib/__tests__/intake-budget.test.ts`

Checks reservation upper bounds, UTF 8 request byte length, actual usage cost, thinking token billing, missing usage metadata, and negative usage values.

### Public report payload — 4 tests

File: `src/lib/__tests__/report-payload.test.ts`

Checks that report totals are recalculated from workload rows, personal lead information is excluded from the public payload, pricing dates and assumptions are retained, and invalid catalog references are rejected.

### Report request schema — 4 tests

File: `src/lib/__tests__/report-schema.test.ts`

Checks valid lead data, invalid email, invalid spend band or intent, and rejection of unexpected request fields.

## CI checks

The GitHub Actions workflow runs these checks on pushes to `main`:

    npm ci
    npm run lint
    npx tsc --noEmit
    npm run test
    npm run build

## Known gaps

- No live Gemini API integration test is run in CI because it needs a private API key and consumes paid usage.
- Supabase RPC behaviour is covered by pure budget and report payload tests, but the SQL schema still needs to be applied and smoke tested against a dedicated Optiq AI project.
- Resend delivery requires configured credentials and a verified sender; it is not exercised in CI.
- Browser accessibility, mobile Lighthouse scores, and a real deployment smoke test are still outstanding.
- Price alert requests are captured as lead intent; recurring price monitoring and notification delivery are not implemented yet.
