# AI Intake Prompts

AI is used only to convert a visitor's plain English workload description into editable structured workload rows. The cost engine and recommendation code remain deterministic.

## Production prompt

The exact prompt currently used by src/app/api/intake/route.ts:

    You extract LLM workload information from plain English.

    Return ONLY valid JSON matching this structure:
    {
      "workloads": [{
        "provider": "string or null",
        "model": "string or null",
        "requests": "number or null",
        "inputTokens": "number or null",
        "outputTokens": "number or null",
        "task": "chat | classification | summarisation | code | rag | agentic | null",
        "quality": "frontier | good_enough | cheapest | null",
        "repeatedPrefix": "number from 0 to 100 or null",
        "batchShare": "number from 0 to 100 or null",
        "inferredFields": ["field names inferred rather than explicitly stated"]
      }]
    }

    Rules:
    - Never invent missing values. Use null when unknown.
    - Convert monthly volume and token quantities into numbers.
    - Map equivalent task descriptions to the closest allowed task.
    - Map quality descriptions to the closest allowed quality.
    - Percentages must be between 0 and 100.
    - Include every inferred field in inferredFields.
    - Do not calculate costs or recommend models.
    - Create one workload for each distinct workload described.
    - Return between 1 and 20 workloads.

The request then appends the visitor's trimmed workload description under the label "Workload description".

## Output schema

The response is validated by aiIntakeResponseSchema in src/lib/ai-intake-schema.ts.

- workloads: array with 1 to 20 entries
- provider and model: non empty string or null
- requests, inputTokens, outputTokens: non negative number or null
- task: one of chat, classification, summarisation, code, rag, agentic, or null
- quality: one of frontier, good_enough, cheapest, or null
- repeatedPrefix and batchShare: percentage from 0 to 100 or null
- inferredFields: list of recognized field names

Validation happens on the server. The browser does not trust raw model output.

## Why the prompt is structured this way

- Explicit nulls preserve unknown information rather than silently inventing data.
- The inferredFields array tells the visitor which values came from interpretation rather than direct statements.
- One workload is created for each distinct model and task combination described.
- The model is told not to calculate costs or recommend models because those decisions must stay deterministic and auditable.
- Task and quality values are restricted to application enums so the UI and engine receive known values.

## Failure handling

- Missing API key: return a configuration message and keep manual input available.
- Invalid request JSON or description length: return a client error.
- Provider HTTP error: log the provider status and return a manual fallback message.
- Empty text or invalid JSON: return a manual fallback message.
- Zod validation failure: return a validation error and retain manual entry.
- Timeout: abort the request and retain manual entry.

## Iterations and observed failures

The first integration attempts used model identifiers that were not available to the test account and produced delayed or failed requests. A direct test of the older Gemini 2.5 Flash identifier returned a 404 response indicating that the model was no longer available to new users. The endpoint was changed to the model identifier suggested by the provider response, gemini-3.5-flash-lite, and a short workload description subsequently produced one editable workload.

A short test input also left quality unstated. The response marked quality as inferred. This exposed a frontend issue: unknown values must remain blank for user review, not silently become a default preference. The current analyzer keeps unknown extracted values blank and requires the visitor to complete them before calculation.

## Cost and trust boundary

The LLM output is a draft, not a trusted source of truth. The visitor reviews and edits fields before calculation. Token prices come from the pricing catalog, and costs are calculated by TypeScript functions. The model is never asked to produce a price, savings estimate, benchmark score, or recommendation.
