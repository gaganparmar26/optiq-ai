# LLM Intake Prompts

## System prompt
Extract LLM workload details from plain English. Return JSON only. Do not invent missing values. Use null for unknown values. Mark inferred fields separately. Do not calculate prices.

## Fields
- provider
- model
- requests
- inputTokens
- outputTokens
- task
- quality
- repeatedPrefix
- batchShare

## Validation
Validate model output with a runtime schema. If validation fails, allow manual entry.

## Status
Prompt specification drafted. API integration and schema validation remain pending.
