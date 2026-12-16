# Pricing Sources

**Project:** Optiq AI  
**Currency:** USD  
**Unit:** USD per 1 million tokens (MTok)  
**Catalog review:** 2026-12-16. Current active model identifiers and listed rates were spot-checked against the linked official provider pages on this date. A dated snapshot is not a live price feed.

These rates are stored in `src/lib/pricing-catalog.ts`. This is a dated snapshot, not a live feed. Check the linked provider page before using the estimate for a purchase or contract.

## OpenAI

Official sources:
- Pricing: https://developers.openai.com/api/docs/pricing
- Batch API: https://developers.openai.com/api/docs/guides/batch

| Model ID | Input | Cached input | 30 minute cache write | Output | Batch |
|---|---:|---:|---:|---:|---:|
| `gpt-6.3-astra` | $8.00 | $0.40 | $10.00 | $40.00 | 50% of standard |
| `gpt-6.2-sol` | $2.00 | $0.10 | $2.50 | $10.00 | 50% of standard |
| `gpt-6.1-terra` | $1.00 | $0.05 | $1.25 | $5.00 | 50% of standard |
| `gpt-6-luna` | $0.10 | $0.01 | $0.125 | $0.50 | 50% of standard |

The calculator uses the 30 minute cache write price. OpenAI also publishes a 12 hour write price at twice the 30 minute rate. Batch requests receive the documented 50% discount. OpenAI's discounted background completion windows are a separate option (30% for 2 hours and 40% for 8 hours); they are not treated as Batch API in this MVP.

## Anthropic

Official sources:
- Pricing: https://platform.claude.com/docs/en/about-claude/pricing
- Model overview: https://platform.claude.com/docs/en/models/overview
- Fable 5.2: https://platform.claude.com/docs/en/models/fable-5-2/overview

| Model ID | Standard input | Cache read | 5 minute cache write | Standard output | Batch |
|---|---:|---:|---:|---:|---:|
| `claude-fable-5-2` | $8.00 | $0.20 | $10.00 | $40.00 | 50% of standard |
| `claude-opus-5-5` | $4.00 | $0.20 | $5.00 | $20.00 | 50% of standard |
| `claude-sonnet-5-5` | $2.00 | $0.10 | $2.50 | $10.00 | 50% of standard |
| `claude-haiku-5-5` up to 100k input | $0.10 | $0.01 | $0.125 | $0.50 | 50% of standard |
| `claude-haiku-5-5` over 100k input | $0.50 | $0.05 | $0.625 | $2.50 | 50% of standard |

Anthropic also offers a one hour cache write option. This catalog models the five minute option and assumes 10% of the repeated prefix is written rather than read. For Haiku 5.5, the engine selects the long context price when the entered average input tokens per request exceeds 100,000. A mix of prompt lengths on both sides of that threshold needs a distribution input for exact billing.

## Google Gemini

Official sources:
- Pricing: https://ai.google.dev/gemini-api/docs/pricing
- API release notes and deprecations: https://ai.google.dev/gemini-api/docs/changelog

| Model ID | Standard input | Standard output | Batch input | Batch output | Cache/storage note | Status |
|---|---:|---:|---:|---:|---|---|
| `gemini-4-carbon` | $4.00 | $20.00 | $2.00 | $10.00 | $0.20 implicit cached input; no explicit cache creation; cache writes change from 2027-01-12 | Current flagship |
| `gemini-4-neon` | $3.00 | $15.00 | $1.50 | $7.50 | $0.15 implicit cached input; no explicit cache creation; cache writes change from 2027-01-12 | Current |
| `gemini-4-hydrogen` | $1.50 | $7.50 | $0.75 | $3.75 | $0.075 implicit cached input; no explicit cache creation; cache writes change from 2027-01-12 | Current |
| `gemini-3.6-flash` | $0.75 through 2026-12-31; $1.50 from 2027-01-01 | $3.75 through 2026-12-31; $7.50 from 2027-01-01 | 50% of standard | $0.075 implicit cached input through 2026-12-31; cache behavior also depends on storage | Previous-generation model; current API identifier |
| `gemini-3.5-flash` | $1.50 | $9.00 | $0.75 | $4.50 | Historical cache and storage pricing | Deprecated 2026-10-08; requests route to Gemini 3.6 Flash |
| `gemini-3.5-flash-lite` | $0.30 | $2.50 | $0.15 | $1.25 | $0.03 implicit cached input plus storage charge | Current |
| `gemini-3.1-flash-lite` | $0.25 | $1.50 | $0.125 | $0.75 | $0.025 implicit cached input plus storage charge | Current |
| `gemini-3.1-pro-preview` up to 200k | $2.00 | $12.00 | $1.00 | $6.00 | $0.20 cached input plus $4.50 per MTok hour storage | Preview; not recommended |
| `gemini-3.1-pro-preview` over 200k | $4.00 | $18.00 | $2.00 | $9.00 | $0.40 cached input plus $4.50 per MTok hour storage | Preview; not recommended |

Google's release notes record Gemini 4 Carbon and Neon as generally available, with Hydrogen positioned for faster everyday coding and agentic workflows. On 2026-12-15, Gemini 4 Argon was deprecated and existing requests route to Carbon pricing; new workloads should select Carbon or Neon. Gemini 4 Carbon's Standard price is $4 / $20 per MTok, Neon is $3 / $15, and Hydrogen is $1.50 / $7.50. The matching Batch prices are half of Standard. Gemini 4 caching currently uses implicit cached input only; the app cannot control or verify cache hits, so the calculator does not estimate repeat-prefix savings for these models. Google announced that from 2027-01-12 cache writes on Gemini 4 cost 1.25x the service tier's base input rate and the read discount is 0.05x with a default 5-minute TTL. The calculator does not model that future cache-write path.

Gemini 3.6 Flash is described as a previous-generation Flash model. Its reduced Standard rate is valid through 2026-12-31 and becomes $1.50 / $7.50 on 2027-01-01; update the dated catalog before that date. Gemini 3.5 Flash was deprecated on 2026-10-08 and requests route to Gemini 3.6 Flash. Its row is historical only and excluded from new workload choices and recommendations. Google cache use can include storage charges, and the app does not ask about retention time; it therefore disables prompt caching savings for Google rather than presenting implicit cache savings as guaranteed. Gemini 3.1 Pro is Preview and is not assigned an automatic recommendation tier. Its price selection uses average input tokens as an approximation; mixed prompts around 200,000 tokens require a distribution input for exact billing.

## Mistral

Official sources:
- Pricing: https://docs.mistral.ai/inference/pricing
- Models: https://docs.mistral.ai/models

| Model ID | Input | Cached input | Output | Status |
|---|---:|---:|---:|---|
| `mistral-medium-3-5` | $1.50* | Not listed | $7.50* | Deprecated since 2026-10-31; historical estimate only |
| `mistral-large-4-0` | $0.70 | $0.07 | $2.10 | Current |
| `mistral-small-2603` | $0.15 | Not listed | $0.60 | Current |
| `ministral-14b-2512` | $0.20 | Not listed | $0.20 | Current |
| `ministral-8b-2512` | $0.15 | Not listed | $0.15 | Current |
| `ministral-3b-2512` | $0.10 | Not listed | $0.10 | Current |

\* The Medium 3.5 rate is the last published rate found in Mistral's model comparison documentation. The model was deprecated on 2026-10-31 and is retained only to estimate existing workloads. It is excluded from recommendations. Use Mistral Large 4 for new integrations.

Model cards:
- Medium 3.5 pricing comparison: https://docs.mistral.ai/getting-started/models/compare?models=mistral-next
- Medium 3.5 lifecycle and deprecation: https://docs.mistral.ai/inference/model-lifecycle
- Medium 3.5 model card: https://docs.mistral.ai/models/model-cards/mistral-medium-3-5-26-04
- Small 4: https://docs.mistral.ai/models/model-cards/mistral-small-4-0-26-03
- Ministral 3 14B: https://docs.mistral.ai/models/model-cards/ministral-3-14b-25-12
- Ministral 3 8B: https://docs.mistral.ai/models/model-cards/ministral-3-8b-25-12
- Ministral 3 3B: https://docs.mistral.ai/models/model-cards/ministral-3-3b-25-12

The cost engine uses the documented 50% batch discount for supported Mistral Batch requests. The current price table lists cached input pricing for Large 4, but not for Small 4 or the Ministral 3 variants. Optiq AI does not estimate cache savings for models without a published cached input rate. Where a separate cache write price is not listed but cached input is published, first writes are conservatively charged at the standard input rate with an explicit 10% write frequency assumption.

## DeepSeek

Official sources:
- Pricing: https://api-docs.deepseek.com/quick_start/pricing/
- Current model list: https://api-docs.deepseek.com/api/list-models/

| Model ID | Peak input, cache miss | Peak input, cache hit | Peak output | Off peak input miss / hit / output |
|---|---:|---:|---:|---:|
| `deepseek-flash` | $0.30 | $0.006 | $1.20 | $0.15 / $0.003 / $0.60 |
| `deepseek-v4-pro` | $1.32 | $0.044 | $3.96 | $0.66 / $0.022 / $1.98 |

The calculator uses peak rates because it does not ask when requests are sent. The official API model list exposes these two current identifiers. It does not invent a third first party model to fill a tier.

## Groq

Official sources:
- Supported models: https://console.groq.com/docs/models
- GPT OSS 20B: https://console.groq.com/docs/model/openai/gpt-oss-20b
- GPT OSS 120B: https://console.groq.com/docs/model/openai/gpt-oss-120b
- Qwen 3.8 27B: https://console.groq.com/docs/model/qwen/qwen3.8-27b
- Deprecations: https://console.groq.com/docs/deprecations

| Model ID | Input | Cached input | Output | Status |
|---|---:|---:|---:|---|
| `openai/gpt-oss-20b` | $0.17 | $0.09 | $0.36 | Production |
| `openai/gpt-oss-120b` | $0.33 | $0.17 | $0.71 | Production |
| `qwen/qwen3.8-27b` | $0.80 | Not listed | $4.00 | Preview |

Groq's Qwen 3.6 27B was deprecated on September 14, 2026 and replaced by Qwen 3.8 27B. Qwen 3.8 is Preview, so it has no task quality tier and is excluded from automatic recommendations. Groq Batch API offers a 50% discount on supported models; its documentation says Batch does not stack with prompt caching. The calculator keeps batch and regular traffic separate.

## Together AI

Official sources:
- Serverless pricing: https://www.together.ai/pricing
- DeepSeek V4.1 Flash 1017: https://www.together.ai/models/deepseek-v4-1-flash-1017
- MiniMax M3.1 Flash: https://www.together.ai/models/minimax-m3-1-flash
- GLM 5.3 Flash: https://www.together.ai/models/glm-5-3-flash

| Model ID | Input | Cached input | Output |
|---|---:|---:|---:|
| `deepseek-ai/DeepSeek-V4.1-Flash-1017` | $0.30 | $0.006 | $1.20 |
| `MiniMaxAI/MiniMax-M3.1-Flash` | $0.15 | $0.015 | $0.60 |
| `zai-org/GLM-5.3-Flash` | $0.15 | $0.03 | $0.50 |

These are Together AI hosted rates, not prices charged by the models' first party APIs. MiniMax M3.1 Flash and GLM 5.3 Flash list cached input rates; where a distinct cache write rate is not published, the calculator models cache creation at the standard input rate and applies the stated 10% write frequency assumption. No batch discount is applied because an applicable public Together AI batch rate was not verified.

## Shared assumptions and exclusions

- The cache write frequency is 10% of the repeated prefix. This is a scenario assumption; actual cache reuse depends on request order and cache lifetime.
- The flat 20% committed capacity reduction is the assignment's Meterline assumption, not a published offer.
- The routing scenario assumes 20% of the workload can be handled by a smaller model. The app does not inspect production request difficulty.
- The calculator does not include every modality, region, taxes, search grounding fees, cache storage charges, or provider-specific service tier modifiers.
- The provider pages linked above were reviewed on 2026-12-16. The catalog is still a snapshot; check the source page before using an estimate for a purchase or contract. Update this file and `src/lib/pricing-catalog.ts` together when a price changes or a model is deprecated.
