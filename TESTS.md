# Automated Tests

Run the complete automated suite:

    npm ci
    npm run test

## Test files

### src/lib/__tests__/cost-engine.test.ts

Covers 11 cost engine cases:

1. Resolves the Google Gemini provider alias to Google pricing.
2. Calculates input and output token costs.
3. Calculates prompt caching savings.
4. Includes both cache writes and cache reads in the caching estimate.
5. Discounts only the eligible batch share.
6. Applies the assumed committed capacity discount.
7. Calculates annual savings without returning negative savings.
8. Prevents the batch share from also receiving the committed capacity discount.
9. Reports prompt caching savings separately.
10. Reports batch and committed capacity savings separately.
11. Verifies that the sum of reported lever savings equals total monthly savings.

The no double counting test is the batch and commitment interaction test. The calculator separates batch traffic before applying the commitment discount.

### src/lib/__tests__/pricing-catalog.test.ts

Covers 9 pricing catalog cases:

1. Checks the configured GPT 6 Luna rates.
2. Checks the configured Groq GPT OSS 120B rates.
3. Checks the configured GPT 5.4 Mini rates.
4. Supports the Google Gemini provider alias.
5. Supports the older Mistral Small model name through an alias.
6. Supports the older Mistral Large model name through an alias.
7. Checks the configured Ministral 3B rates.
8. Records the configured Gemini 3.8 Flash price validity date.
9. Requires a source URL, check date, and finite non negative input and output rates for every catalog entry.

These tests verify catalog values and internal consistency. They do not replace periodic manual verification against provider pricing pages.

### src/lib/__tests__/recommendation-engine.test.ts

Covers 2 recommendation cases:

1. Does not invent recommendations when verified benchmark profiles are unavailable.
2. Returns no recommendations for zero, negative, or invalid current cost.

### src/lib/__tests__/workload-schema.test.ts

Covers 2 workload input validation cases:

1. Accepts a valid workload.
2. Rejects negative request volume and an invalid task type.

### src/lib/__tests__/ai-intake-schema.test.ts

Covers 4 AI response validation cases:

1. Accepts a valid structured AI extraction.
2. Rejects percentages outside the allowed 0 to 100 range.
3. Rejects unknown task and quality enum values.
4. Allows absent workload information only when represented as null.

## Additional quality checks

The GitHub Actions workflow runs:

    npm run lint
    npx tsc --noEmit
    npm run test
    npm run build

## Known test gaps

- The AI route does not yet have integration tests for provider timeouts, HTTP errors, and rate limiting.
- The daily $5 LLM spend cap is not implemented yet, so there is no spend cap test.
- Model downgrade and routing are not part of the cost engine yet, so there are no tests for those levers.
- Lead capture, database persistence, email delivery, report privacy, and public share URLs are not implemented and therefore are not yet covered.
