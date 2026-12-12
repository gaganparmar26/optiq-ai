# Automated Tests

Run the complete automated suite:

    npm ci
    npm run test

## Current automated test inventory

The current suite contains 42 tests across five test files.

### src/lib/__tests__/cost-engine.test.ts

16 cost engine tests:

1. Resolves the Google Gemini provider alias to Google pricing.
2. Calculates input and output costs.
3. Calculates prompt caching savings.
4. Includes cache writes and cache reads in the prompt caching estimate.
5. Discounts only the eligible batch share.
6. Applies the assumed committed capacity discount.
7. Calculates annual savings safely without negative savings.
8. Prevents batch traffic from also receiving the committed capacity discount.
9. Reports prompt caching savings separately.
10. Reports batch and committed capacity savings separately.
11. Verifies that the sum of lever savings equals total monthly savings.
12. Selects a cheaper documented balanced model for a good enough workload.
13. Routes an assumed 20% easy request share when no cheaper balanced downgrade is available.
14. Verifies model downgrade and routing are never applied to the same traffic.
15. Uses standard Claude Haiku pricing at exactly 100,000 input tokens.
16. Uses the published Claude Haiku long context price above 100,000 input tokens.

Test 8 verifies that batch and regular traffic are separated before the commitment discount is applied. Tests 12 to 14 cover model downgrade and routing strategy selection.

### src/lib/__tests__/pricing-catalog.test.ts

14 pricing catalog tests:

1. Checks GPT 6 Luna standard, cached, cache write, and batch prices.
2. Checks current Groq GPT OSS 120B rates.
3. Checks current Groq GPT OSS 20B rates.
4. Records the Groq Qwen 3.6 27B preview price and status.
5. Checks GPT 5.4 Mini rates.
6. Supports the Google Gemini provider alias.
7. Supports the older Mistral Small model name through an alias and confirms no unsupported cache rate.
8. Supports the older Mistral Large model name through an alias.
9. Checks official Ministral 3B, 8B, and 14B identifiers and prices.
10. Records the Gemini 3.8 Flash price validity date.
11. Checks standard and long context Claude Haiku 5.5 pricing.
12. Checks GPT 6.1 Terra standard and cache rates.
13. Checks Claude Fable 5.2 pricing.
14. Requires an official source URL, check date, and finite non negative token rates for every catalog entry.

These tests verify the configured pricing snapshot. They do not replace manual rechecking of provider documentation before a new pricing release.

### src/lib/__tests__/recommendation-engine.test.ts

6 recommendation tests:

1. Returns no recommendations for invalid or zero current cost.
2. Returns at most three cheaper frontier candidates with task tier evidence.
3. Does not recommend economical models when the visitor selects good enough.
4. Allows economical models when the visitor selects cheapest that works.
5. Excludes preview models that have no task quality tier.
6. Sorts recommendations by monthly cost ascending.

### src/lib/__tests__/workload-schema.test.ts

2 workload input validation tests:

1. Accepts a valid workload.
2. Rejects negative request volume and an invalid task type.

### src/lib/__tests__/ai-intake-schema.test.ts

4 AI response validation tests:

1. Accepts a valid structured AI extraction.
2. Rejects percentages outside the allowed 0 to 100 range.
3. Rejects unknown task and quality enum values.
4. Allows unknown information only when represented as null.

These are schema tests, not live Gemini API integration tests.

## Additional quality checks

The GitHub Actions workflow runs:

    npm run lint
    npx tsc --noEmit
    npm run test
    npm run build

## Known test gaps

- The AI route does not yet have integration tests for provider timeouts, HTTP errors, or persistent rate limiting.
- The hard $5 daily LLM spend cap is not implemented yet, so there is no spend cap test.
- Lead capture, database persistence, email delivery, report privacy, and public share URLs are not implemented and therefore are not yet covered.
- Browser level accessibility and responsive UI checks are not automated yet.
