# Pricing Sources

**Project:** Optiq AI  
**Currency:** USD  
**Unit:** USD per 1 million tokens (MTok)  
**Checked:** 2026-12-12

This is a dated pricing snapshot, not a live price feed. Each listed model matches a record in src/lib/pricing-catalog.ts. Recheck provider documentation before relying on estimates after the checked date.

## OpenAI

Official source: https://developers.openai.com/api/docs/pricing

| Model ID | Standard input | Cached input | 30 minute cache write | Standard output | Batch |
|---|---:|---:|---:|---:|---:|
| gpt-6.3-astra | $8.00 | $0.40 | $10.00 | $40.00 | 50% of standard |
| gpt-6.2-sol | $2.00 | $0.10 | $2.50 | $10.00 | 50% of standard |
| gpt-6.1-terra | $1.00 | $0.05 | $1.25 | $5.00 | 50% of standard |
| gpt-6-luna | $0.10 | $0.01 | $0.125 | $0.50 | 50% of standard |
| gpt-5.4-mini | $0.75 | $0.075 | Standard input rate used | $4.50 | 50% of standard |

These are standard short context rates. OpenAI publishes higher long context prices for some models; the current form does not capture the context length distribution needed to select those rates accurately. The 10% cache write frequency used in Optiq AI is an application assumption, not a provider statistic. The pricing page lists a higher 12 hour cache write rate; the calculator uses the 30 minute rate.

## Anthropic

Official source: https://platform.claude.com/docs/en/about-claude/pricing

| Model ID | Standard input | Cache read | 5 minute cache write | Standard output | Batch input / output |
|---|---:|---:|---:|---:|---:|
| claude-fable-5-2 | $8.00 | $0.20 | $10.00 | $40.00 | $4.00 / $20.00 |
| claude-opus-5-5 | $4.00 | $0.20 | $5.00 | $20.00 | $2.00 / $10.00 |
| claude-sonnet-5-5 | $2.00 | $0.10 | $2.50 | $10.00 | $1.00 / $5.00 |
| claude-haiku-5-5 (prompt up to 100k) | $0.10 | $0.01 | $0.125 | $0.50 | $0.05 / $0.25 |
| claude-haiku-5-5 (prompt over 100k) | $0.50 | $0.05 | $0.625 | $2.50 | $0.25 / $1.25 |

Anthropic also publishes a one hour cache write rate. This catalog uses the five minute write rate. Cache write frequency is modelled as 10% of repeated prefixes, an application assumption. Haiku 5.5 pricing changes when an individual prompt exceeds 100,000 input tokens. The cost engine selects the rate using average input tokens per request; workloads spanning both sides of the threshold need a token distribution input for an exact estimate.

## Google Gemini

Official source: https://ai.google.dev/gemini-api/docs/pricing

| Model ID | Standard input | Standard output | Batch input | Batch output | Cache note |
|---|---:|---:|---:|---:|---|
| gemini-3.8-flash | $0.75 | $3.75 | $0.375 | $1.875 | Cache token price plus storage fee |
| gemini-3.5-flash-lite | $0.30 | $2.50 | $0.15 | $1.25 | Cache token price plus storage fee |
| gemini-3.1-flash-lite | $0.25 | $1.50 | $0.125 | $0.75 | Cache token price plus storage fee |

Gemini 3.8 Flash's listed price is valid through 2026-12-31. From 2027-01-01 Google lists $1.50 input and $7.50 output per MTok. Context cache storage fees are not included in the calculator, so Google prompt caching savings are disabled. Batch rates are 50% of standard.

## Mistral

Official pricing source: https://docs.mistral.ai/inference/pricing

Official model cards:
- Mistral Medium 3.5: https://docs.mistral.ai/models/model-cards/mistral-medium-3-5-26-04
- Mistral Small 4: https://docs.mistral.ai/models/model-cards/mistral-small-4-0-26-03
- Ministral 3 14B: https://docs.mistral.ai/models/model-cards/ministral-3-14b-25-12
- Ministral 3 8B: https://docs.mistral.ai/models/model-cards/ministral-3-8b-25-12
- Ministral 3 3B: https://docs.mistral.ai/models/model-cards/ministral-3-3b-25-12

| Model ID | Standard input | Cached input | Standard output |
|---|---:|---:|---:|
| mistral-medium-3-5 | $1.50 | Not listed | $7.50 |
| mistral-large-4-0 | $0.70 | $0.07 | $2.10 |
| mistral-small-2603 | $0.15 | Not listed | $0.60 |
| ministral-14b-2512 | $0.20 | Not listed | $0.20 |
| ministral-8b-2512 | $0.15 | Not listed | $0.15 |
| ministral-3b-2512 | $0.10 | Not listed | $0.10 |

Mistral Batch API supports a 50% discount. No cached input rate is assumed when the official price table does not list one.

## DeepSeek

Official sources:
- Pricing: https://api-docs.deepseek.com/quick_start/pricing/
- Current model list: https://api-docs.deepseek.com/api/list-models/

| Model ID | Peak input, cache miss | Peak input, cache hit | Peak output | Off peak input miss / hit / output |
|---|---:|---:|---:|---:|
| deepseek-flash | $0.30 | $0.006 | $1.20 | $0.15 / $0.003 / $0.60 |
| deepseek-v4-pro | $1.32 | $0.044 | $3.96 | $0.66 / $0.022 / $1.98 |

Optiq AI uses peak rates because the workload form does not ask when requests run. The current official API model list exposes two model identifiers. Retired aliases are not counted as additional current models.

## Groq

Official model pages:
- GPT OSS 20B: https://console.groq.com/docs/model/openai/gpt-oss-20b
- GPT OSS 120B: https://console.groq.com/docs/model/openai/gpt-oss-120b
- Supported models and Qwen preview: https://console.groq.com/docs/models
- Prompt caching: https://console.groq.com/docs/prompt-caching

| Model ID | Input | Cached input | Output | Status |
|---|---:|---:|---:|---|
| openai/gpt-oss-20b | $0.17 | $0.09 | $0.36 | Production |
| openai/gpt-oss-120b | $0.33 | $0.17 | $0.71 | Production |
| qwen/qwen3.6-27b | $0.60 | Not listed | $3.00 | Preview |

Groq prompt caching is automatic and has no additional write fee. Successful cache hits reduce eligible cached input tokens by 50%. The application models a 10% cache write share to account for initial writes and uses only the regular traffic portion for caching. Groq Batch API receives a 50% discount, and the batch discount does not stack with the cache discount. Qwen 3.6 27B is explicitly Preview and should not be selected for production recommendations.

## Together AI

Official serverless pricing: https://www.together.ai/pricing

Official model pages:
- DeepSeek V4.1 Flash 1017: https://www.together.ai/models/deepseek-v4-1-flash-1017
- MiniMax M3.1 Flash: https://www.together.ai/models/minimax-m3-1-flash
- GLM 5.3 Flash: https://www.together.ai/models/glm-5-3-flash

| Model ID | Input | Cached input | Output |
|---|---:|---:|---:|
| deepseek-ai/DeepSeek-V4.1-Flash-1017 | $0.30 | $0.006 | $1.20 |
| MiniMaxAI/MiniMax-M3.1-Flash | $0.15 | $0.015 | $0.60 |
| zai-org/GLM-5.3-Flash | $0.15 | $0.03 | $0.50 |

These are Together AI hosted rates, not the prices charged by the models' first party APIs. No Together AI batch discount is applied because an applicable public batch rate was not verified.

## Application assumptions and limitations

- Cache write frequency of 10% is a scenario assumption. Actual cache hit rates depend on prefix reuse, expiration, and request ordering.
- The flat 20% committed capacity discount is the Meterline assignment assumption, not a public provider price or binding offer.
- The cost engine does not model Gemini cache storage charges, audio or image token pricing, regional premiums, taxes, and every provider-specific modifier.
- DeepSeek uses peak rates until the form collects request timing.
- OpenAI long context pricing is not selected dynamically yet.
- Prices are snapshots checked on 2026-12-12. Update this document and the catalog together whenever a provider changes a price or retires a model.
- No unknown price is silently assigned a zero cost.
