# AI Intake Prompts

## Purpose and boundary

The only LLM feature is optional plain English extraction into editable workload form rows. The model does not calculate token prices, costs, savings, discounts, or recommendations. Those remain deterministic TypeScript code.

## Production configuration

- Provider: Google Gemini API
- Model: `gemini-3.5-flash-lite`
- Response MIME type: `application/json`
- Temperature: `0.1`
- Maximum output tokens: `1024`
- Request timeout: `60 seconds`
- Server route: `src/app/api/intake/route.ts`
- Output normalization and validation: `src/lib/ai-intake-schema.ts`

## Exact production prompt

The following prompt lines are joined with newline characters. The trimmed visitor description is appended after the label `Workload description:`.

```text
You convert a plain English description into editable AI workload form data.
Return ONLY valid JSON. Do not use Markdown or code fences.
The top level must be an object with a workloads array containing 1 to 20 objects.
Every workload object MUST include exactly these keys: provider, model, requests, inputTokens, outputTokens, task, quality, repeatedPrefix, batchShare, inferredFields.
provider and model must be strings, or null when the user did not identify them. Do not guess a specific model version.
requests is monthly request count. inputTokens and outputTokens are average tokens per request. These must be non-negative numbers, or null when unknown. Convert values such as 10k into 10000.
task must be exactly one of: chat, classification, summarisation, code, rag, agentic, or null.
Map conversational assistants and customer support chat to chat; categorisation, sentiment analysis and moderation to classification; summarization to summarisation; software or code generation to code; retrieval augmented generation to rag; autonomous agents or tool use to agentic.
quality must be exactly one of: frontier, good_enough, cheapest, or null. Map premium or highest quality to frontier, balanced or standard quality to good_enough, and budget or lowest cost to cheapest.
repeatedPrefix and batchShare are percentages from 0 to 100, or null when unknown. Never use fractions for percentages.
inferredFields must always be an array containing only field names inferred by you from this exact list: provider, model, requests, inputTokens, outputTokens, task, quality, repeatedPrefix, batchShare. Use an empty array if none are inferred.
Never invent missing numeric values. Use null when unknown. Never infer a model version or provider that is not supported by the description.
Do not calculate costs, savings, or recommend models.
Create one workload for each distinct provider, model, and task combination described.
```

## Output schema and validation

The top level must contain a `workloads` array with 1 to 20 items. Every item is normalized and validated against `aiIntakeResponseSchema` in `src/lib/ai-intake-schema.ts`.

| Field | Accepted value |
|---|---|
| `provider` | Non empty string or null |
| `model` | Non empty string or null |
| `requests` | Non negative number or null |
| `inputTokens` | Non negative number or null |
| `outputTokens` | Non negative number or null |
| `task` | chat, classification, summarisation, code, rag, agentic, or null |
| `quality` | frontier, good_enough, cheapest, or null |
| `repeatedPrefix` | Number from 0 to 100 or null |
| `batchShare` | Number from 0 to 100 or null |
| `inferredFields` | Array of known field names |

The raw model response is untrusted. Before it reaches the browser, the server:
- Accepts common camel case and snake case aliases for field keys.
- Converts numeric strings with separators and suffixes such as `10k` to numbers.
- Converts strings such as `30%` to percentage numbers.
- Maps common task wording such as `summarization` to the application's `summarisation` value.
- Maps quality descriptions such as `balanced` to `good_enough`.
- Turns absent, empty, or clearly unknown fields into null. An absent inferred field list becomes an empty array.
- Drops unrecognized inferred field labels rather than passing them into the application.
- Rejects out of range values, unsupported task or quality categories, and invalid response structures.

The frontend marks inferred fields and leaves unknown values empty. No cost is calculated until the visitor reviews and completes the form.

## Failure handling

Missing provider configuration, rate limits, spend cap exhaustion, provider errors, timeouts, empty text, invalid JSON, and schema failures return a clear error. The user can always continue with manual input. Raw Gemini output is not trusted by the browser.

## Prompt evolution and observed failures

An earlier strict schema rejected otherwise parseable responses when a model used natural variations in enum wording, numeric strings, or snake case keys. The production UI exposed this as a validation failure, but the raw model response was not retained because logging complete user workload content would create a privacy risk. Rather than inventing a captured production payload, regression tests now include reproducible examples such as `requests: "10,000"`, `input_tokens: "1,200"`, `task_type: "code generation"`, `quality_tier: "balanced"`, and `repeated_prefix_percentage: "30%"`. The normalizer maps them to the typed schema before validation.

A separate earlier issue silently defaulted an unstated quality requirement to `good_enough`. The analyzer now keeps unknown values blank and requires user review before calculation.

## Cost and trust boundary

The LLM output is a draft, not a source of truth. The visitor reviews and edits the fields before calculation. Token prices come from the catalog, and all costs and recommendations are calculated by TypeScript functions. The model is never asked to produce a price, savings estimate, benchmark score, or recommendation.
