# Automated Tests

Run the suite from the repository root:

    npm ci
    npm run test

## Current test inventory

There are 60 automated tests across eight files.

### Cost engine — 16 tests

File: \`src/lib/__tests__/cost-engine.test.ts\`

Checks Google provider alias resolution, input and output token costs, prompt caching reads and writes, batch eligibility, the assumed 20% committed discount, nonnegative annual savings, no batch/commitment double count, separate lever contributions, savings reconciliation, balanced model downgrade, assumed 20% routing when it is the lower cost option, mutual exclusion of downgrade and routing, and Claude Haiku standard/long context price selection.

### Pricing catalog — 18 tests

File: \`src/lib/__tests__/pricing-catalog.test.ts\`

Checks GPT 6 Luna and GPT 6.3 Astra prices, Groq GPT OSS 20B and 120B, the Qwen 3.8 Preview rate and status, the Google provider alias, Gemini 3.1 Pro Preview standard/long context prices, Gemini 3.6 and 3.5 Flash prices, exclusion of the superseded Gemini 3.8 catalog entry, Mistral Medium 3.5 rates, Mistral aliases, Ministral 3B/8B/14B identifiers, Claude Haiku standard/long context prices, GPT 6.1 Terra, Claude Fable 5.2, and source/date/valid-rate requirements for every catalog entry.

These tests protect the stored snapshot. They do not replace checking official provider prices before relying on a production estimate.

### Recommendation engine — 6 tests

File: \`src/lib/__tests__/recommendation-engine.test.ts\`

Checks invalid current costs, the three alternative limit, task tier and quality requirement filtering, allowance of economical models only for the cheapest requirement, exclusion of Preview models without a task tier, and cost ordering.

### Workload schema — 2 tests

File: \`src/lib/__tests__/workload-schema.test.ts\`

Checks a valid workload and rejects negative request counts or invalid task types.

### AI response schema — 4 tests

File: \`src/lib/__tests__/ai-intake-schema.test.ts\`

Checks valid structured extraction, out of range percentages, invalid task/quality values, and unknown values represented as null.

### Gemini intake budget — 6 tests

File: \`src/lib/__tests__/intake-budget.test.ts\`

Checks conservative reservation bounds, UTF 8 request byte length, actual usage costing, thinking token billing, missing usage metadata, and negative usage.

### Public report payload — 4 tests

File: \`src/lib/__tests__/report-payload.test.ts\`

Checks that report totals are recalculated from workloads, personal lead fields are excluded from public payloads, pricing assumptions are retained, and unknown catalog references are rejected.

### Report request schema — 4 tests

File: \`src/lib/__tests__/report-schema.test.ts\`

Checks valid lead information, invalid email, invalid spend band or intent, and rejection of unknown request fields.

## CI

The GitHub Actions workflow runs on pushes to \`main\`:

    npm ci
    npm run lint
    npx tsc --noEmit
    npm run test
    npm run build

## Still to verify outside CI

- The Gemini endpoint needs a real API key and a configured dedicated Supabase project for a live request test.
- The SQL schema needs to be applied and smoke tested against that dedicated project. It must not be applied to a database belonging to another application.
- Resend delivery requires a configured key and verified sender.
- Mobile accessibility, Lighthouse targets, deployment, and public report smoke tests remain outstanding.
- Price alert requests are stored as lead intent. A recurring price monitoring job is not implemented yet.
