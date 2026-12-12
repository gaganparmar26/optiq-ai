# Pricing Sources

**Project:** Optiq AI  
**Currency:** USD  
**Unit:** USD per 1 million tokens (MTok)  
**Checked:** 2026-12-12

This is a dated pricing snapshot, not a live price feed. Each model row below matches the model identifier and rates used in `src/lib/pricing-catalog.ts`. Recheck the official source before relying on the estimate after the checked date.

## OpenAI

Official source: https://developers.openai.com/api/docs/pricing

| Model ID | Standard input | Cached input | Cache write | Standard output | Batch |
|---|---:|---:|---:|---:|---:|
| `gpt-6.3-astra` | $8.00 | $0.40 | $10.00 (30m) | $40.00 | 50% of standard |
| `gpt-6.2-sol` | $2.00 | $0.10 | $2.50 (30m) | $10.00 | 50% of standard |
| `gpt-6.1-terra` | $1.00 | $0.05 | $1.25 (30m) | $5.00 | 50% of standard |
| `gpt-6-luna` | $0.10 | $0.01 | $0.125 (30m) | $0.50 | 50% of standard |
| `gpt-5.4-mini` | $0.75 | $0.075 | Standard input rate used | $4.50 | 50% of standard |

Cache write frequency in the estimate is 10%. That frequency is an explicit workload assumption, not a provider statistic. OpenAI's pricing page also lists 12 hour cache write rates, which are higher than the 30 minute rates shown above.

## Anthropic

Official source: https://platform.claude.com/docs/en/about-claude/pricing

| Model ID | Standard input | Cache read | 5m cache write | Standard output | Batch |
|---|---:|---:|---:|---:|---:|
| `claude-fable-5-2` | $8.00 | $0.20 | $10.00 | $40.00 | $4.00 / $20.00 |
| `claude-opus-5-5` | $4.00 | $0.20 | $5.00 | $20.00 | $2.00 / $10.00 |
| `claude-sonnet-5-5` | $2.00 | $0.10 | $2.50 | $10.00 | $1.00 / $5.00 |
| `claude-haiku-5-5` (prompt up to 100k) | $0.10 | $0.01 | $0.125 | $0.50 | $0.05 / $0.25 |
| `claude-haiku-5-5` (prompt over 100k) | $0.50 | $0.05 | $0.625 | $2.50 | $0.25 / $1.25 |

Anthropic documents two cache durations. The table uses the 5 minute write rate; one hour writes cost 2x the base input price. The calculator uses a 10% cache write frequency assumption. Haiku 5.5 changes price when an individual prompt exceeds 100,000 input tokens. The cost engine chooses the rate using the entered average input tokens per request, so workloads distributed across both sides of the threshold need a more detailed input distribution to be exact.

Batch processing is discounted by 50% on input and output tokens.

## Google Gemini

Official source: https://ai.google.dev/gemini-api/docs/pricing

| Model ID | Standard input | Standard output | Batch input | Batch output | Cache note |
|---|---:|---:|---:|---:|---|
| `gemini-3.8-flash` | $0.75 | $3.75 | $0.375 | $1.875 | $0.075 cache tokens plus storage fee |
| `gemini-3.5-flash-lite` | $0.30 | $2.50 | $0.15 | $1.25 | $0.03 cache tokens plus storage fee |
| `gemini-3.1-flash-lite` | $0.25 | $1.50 | $0.125 | $0.75 | $0.025 cache tokens plus storage fee |

For Gemini 3.8 Flash, the listed standard rate is valid through 2026-12-31. Google publishes the following rates starting 2027-01-01: $1.50 input and $7.50 output per MTok. Its cache token price and storage price also change on that date. Optiq AI does not apply Gemini caching savings because it does not yet model cache storage duration fees. Batch rates shown above are 50% of standard rates.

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
| `mistral-medium-3-5` | $1.50 | Not listed | $7.50 |
| `mistral-large-4-0` | $0.70 | $0.07 | $2.10 |
| `mistral-small-2603` | $0.15 | Not listed | $0.60 |
| `ministral-14b-2512` | $0.20 | Not listed | $0.20 |
| `ministral-8b-2512` | $0.15 | Not listed | $0.15 |
| `ministral-3b-2512` | $0.10 | Not listed | $0.10 |

Mistral Batch API supports a 50% discount. No cached input rate is assumed where the official price table shows no cached input price.

## DeepSeek

Official source: https://api-docs.deepseek.com/quick_start/pricing/  
Current model list: https://api-docs.deepseek.com/api/list-models/

| Model ID | Peak input (cache miss) | Peak input (cache hit) | Peak output | Off peak input miss / hit / output |
|---|---:|---:|---:|---:|
| `deepseek-flash` | $0.30 | $0.006 | $1.20 | $0.15 / $0.003 / $0.60 |
| `deepseek-v4-pro` | $1.32 | $0.044 | $3.96 | $0.66 / $0.022 / $1.98 |

Optiq AI uses peak rates as a conservative estimate because the form does not ask when the requests run. DeepSeek's current API model list contains two current model IDs. Retired aliases are not counted as separate current models.

## Groq

Official model pages:
- GPT OSS 20B: https://console.groq.com/docs/model/openai/gpt-oss-20b
- GPT OSS 120B: https://console.groq.com/docs/model/openai/gpt-oss-120b

| Model ID | Input | Cached input | Output |
|---|---:|---:|---:|
| `openai/gpt-oss-20b` | $0.17 | $0.09 | $0.36 |
| `openai/gpt-oss-120b` | $0.33 | $0.17 | $0.71 |

Groq Batch API gives a 50% discount on supported models. Its documentation says the batch discount does not stack with prompt caching. The calculator separates batch traffic from regular traffic, so batch tokens do not receive prompt caching savings.

Groq lists some other models as Enterprise / Contact Sales without public per token rates. Those are not included in the public price catalog.

## Together AI

Official serverless pricing: https://www.together.ai/pricing

Official model pages:
- DeepSeek V4.1 Flash 1017: https://www.together.ai/models/deepseek-v4-1-flash-1017
- MiniMax M3.1 Flash: https://www.together.ai/models/minimax-m3-1-flash
- GLM 5.3 Flash: https://www.together.ai/models/glm-5-3-flash

| Model ID | Input | Cached input | Output |
|---|---:|---:|---:|
| `deepseek-ai/DeepSeek-V4.1-Flash-1017` | $0.30 | $0.006 | $1.20 |
| `MiniMaxAI/MiniMax-M3.1-Flash` | $0.15 | $0.015 | $0.60 |
| `zai-org/GLM-5.3-Flash` | $0.15 | $0.03 | $0.50 |

These are Together AI hosted rates. They are not the prices charged by the models' first party APIs. The calculator does not apply a Together AI batch discount because an applicable public batch rate was not confirmed in the pricing source.

## Application assumptions and limitations

- The 10% cache write frequency is a scenario assumption. Actual cache hit rates depend on prefix reuse, cache lifetime, invalidation, and request ordering.
- The flat 20% committed capacity discount is the assignment's Meterline assumption, not a public provider price or a real offer.
- The cost engine does not model Gemini cache storage charges, audio or image token pricing, regional premiums, taxes, or every provider specific modifier.
- DeepSeek prices are calculated at peak rates until the form collects request timing.
- Prices are snapshots checked on 2026-12-12. Update the catalog and this document together when a provider changes a price or retires a model.
- No unlisted model or unknown price is silently assigned a zero cost.
