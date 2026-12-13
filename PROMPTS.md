# AI Intake Prompts

## Purpose and boundary

Optiq AI uses Gemini only when a visitor chooses plain English workload intake. The model extracts workload fields into a draft for the visitor to review. It does not calculate token costs, compare prices, rank models, estimate savings, or make a production routing decision.

The production prompt is defined in `src/app/api/intake/route.ts`. The server appends the visitor's trimmed description after the fixed instructions. Keep this document synchronized whenever the production prompt changes.

## Exact production prompt

The current production prompt is the following text:

```text
You extract LLM workload information from plain English.
Return only valid JSON with a workloads array.
Each workload must contain provider, model, requests, inputTokens, outputTokens, task, quality, repeatedPrefix, batchShare, and inferredFields.
Use null for missing values. Never invent values.
Allowed tasks: chat, classification, summarisation, code, rag, agentic.
Allowed quality values: frontier, good_enough, cheapest.
Percentages must be between 0 and 100.
Include inferred fields in inferredFields.
Do not calculate costs or recommend models.
Create one workload for each distinct model and task. Return between 1 and 20 workloads.
```

The server then appends:

```text
Workload description:
[visitor's trimmed description]
```

## Output validation

The raw response is parsed as JSON and validated on the server with `aiIntakeResponseSchema` from `src/lib/ai-intake-schema.ts`.

Each workload supports:

| Field | Expected value |
|---|---|
| provider | Non empty string or null |
| model | Non empty string or null |
| requests | Non negative number or null |
| inputTokens | Non negative number or null |
| outputTokens | Non negative number or null |
| task | chat, classification, summarisation, code, rag, agentic, or null |
| quality | frontier, good_enough, cheapest, or null |
| repeatedPrefix | Number from 0 to 100 or null |
| batchShare | Number from 0 to 100 or null |
| inferredFields | Array of recognized field names |

The schema is the authority for the accepted shape. Do not rely on a model response merely because it is valid JSON.

## Why the prompt is deliberately narrow

- **Unknown values stay unknown.** Null is safer than a fabricated request count, token count, task, or quality preference.
- **One row represents one workload.** Separate tasks or models should not be merged into one average.
- **Inference is visible.** The model reports which values it inferred so the visitor can review them.
- **The model cannot perform arithmetic.** Pricing and cost logic must remain deterministic, auditable, and covered by unit tests.
- **The visitor remains in control.** Extracted values are editable and are reviewed before a calculation is made.

## Model and generation controls

The route calls the configured Gemini model from `GEMINI_INTAKE_MODEL`, requests JSON output, uses temperature 0.1, limits output to 1,024 tokens, and applies a 60 second timeout. The API key is read only on the server from `GEMINI_API_KEY`.

## Failure handling

- Missing API key: return a configuration message and keep manual entry available.
- Missing database or spend guard configuration: disable AI intake and keep manual entry available.
- Oversized request or description: reject before calling Gemini.
- Per IP limit or daily budget reached: return a clear rate or budget message without calling Gemini.
- Provider error or timeout: return a manual fallback message.
- Empty or malformed JSON: return a manual fallback message.
- Schema validation failure: reject the extraction and retain manual entry.

The shared daily Gemini budget is capped at $5. The route reserves a conservative estimated amount in Neon before calling Gemini and settles against provider usage metadata afterward. If usage metadata is missing, the full reservation is charged. If actual usage exceeds the reservation, the amount remains reserved for reconciliation rather than being silently released.

## Prompt development notes

An earlier integration attempt used a Gemini model identifier that returned a provider 404 for the test account. The configured model was changed after checking the provider response. The prompt and schema were then kept focused on extraction rather than allowing the model to fill missing values with assumptions.

A test description that omitted the quality requirement showed why inferred fields must be visible. The first UI behavior silently selected a default quality value. That behavior was removed: an unknown quality requirement remains blank until the visitor chooses one.

## What did not work and what changed

- Treating valid JSON as sufficient was not enough; the response also needs schema validation.
- Allowing the model to calculate savings would make results difficult to reproduce and audit, so cost calculation remains outside the prompt.
- Filling missing values with defaults hid uncertainty, so missing fields now remain blank for review.
- A provider model identifier cannot be assumed to remain available indefinitely; model configuration and the pricing catalog need periodic verification.

## Trust boundary

Gemini output is untrusted user facing draft data. The server validates it, the visitor reviews it, and the deterministic calculator independently validates workload inputs and obtains prices from the local catalog. The browser never receives the Gemini API key.
