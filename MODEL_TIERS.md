# Model Tiers

## Purpose and trust boundary

This document records qualitative model candidates using current provider descriptions and official model documentation. It does not claim that model scores across vendors are directly comparable.

The current recommender uses the qualitative task tiers below. Each placement is based on provider documentation plus explicit engineering judgement, not an independent numeric benchmark score. It returns up to three lower cost alternatives that satisfy the selected tier and shows the reason and trade off. Users must validate candidates against their own evaluation set before changing production traffic.

## Selectable provider coverage

The analyzer exposes OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq, and Together AI. Together AI and Groq provide hosted open weight model options.

| Provider | Higher capability / flagship | Balanced / mid tier | Lower cost / smallest | Coverage note |
|---|---|---|---|---|
| OpenAI | GPT 6.3 Astra | GPT 6.2 Sol | GPT 6.1 Terra; GPT 6 Luna; GPT 5.4 Mini | Current standard short context prices are catalogued. Long context prices are higher for some models and are not dynamically selected yet. |
| Anthropic | Claude Fable 5.2 | Claude Opus 5.5; Claude Sonnet 5.5 | Claude Haiku 5.5 | Haiku pricing changes above 100k input tokens per request. The calculator uses average input tokens as its current approximation. |
| Google Gemini | Gemini 3.8 Flash | Gemini 3.5 Flash Lite | Gemini 3.1 Flash Lite | Context cache storage fees are not modelled, so caching savings are disabled for these entries. |
| Mistral | Mistral Medium 3.5 | Mistral Large 4; Mistral Small 4; Ministral 3 14B | Ministral 3 8B; Ministral 3 3B | Uses official model cards and published rates. |
| DeepSeek | DeepSeek V4 Pro | DeepSeek V4.1 Flash | No third current first party API model found | The current official API model list exposes two identifiers. No retired alias is presented as a third current model. |
| Groq | GPT OSS 120B | Qwen 3.6 27B (Preview) | GPT OSS 20B | Qwen 3.6 27B is marked Preview by Groq and is included for evaluation visibility only, not as a production recommendation. |
| Together AI | DeepSeek V4.1 Flash 1017 | MiniMax M3.1 Flash | GLM 5.3 Flash | Uses Together AI hosted rates, not first party provider prices. |

The DeepSeek model count is an acknowledged provider coverage gap. It is safer to expose the two current API models than to invent a third model or list a retired alias as current.

## Task level qualitative map

These task specific tiers are used by the deterministic recommender. They are qualitative documentation based placements, not measured benchmark scores. Each placement is a judgement about intended capability and cost fit, and must be validated against the user's own evaluation set before a production model change.

| Task | Higher capability candidates | Balanced candidates | Lower cost candidates | Evidence and judgment |
|---|---|---|---|---|
| Chat | GPT 6.3 Astra; Claude Fable 5.2; Claude Opus 5.5; Mistral Medium 3.5 | GPT 6.2 Sol; Claude Sonnet 5.5; Mistral Large 4; DeepSeek V4.1 Flash | GPT 6.1 Terra; GPT 6 Luna; Claude Haiku 5.5; Gemini 3.1 Flash Lite; Ministral 3 3B | Provider descriptions establish intended capability and latency positioning. They do not prove equal quality on an individual product's workload. |
| Classification / extraction | GPT 6.3 Astra; Claude Opus 5.5 | Claude Haiku 5.5; Gemini 3.5 Flash Lite; Mistral Small 4; GLM 5.3 Flash | GPT 6 Luna; Gemini 3.1 Flash Lite; Ministral 3 3B | Anthropic positions Haiku for high volume classification and extraction. Google positions Flash Lite for simple data processing. |
| Summarisation | GPT 6.3 Astra; Claude Fable 5.2; Claude Opus 5.5; Mistral Medium 3.5 | GPT 6.2 Sol; Claude Sonnet 5.5; Gemini 3.5 Flash Lite; DeepSeek V4.1 Flash | GPT 6 Luna; Gemini 3.1 Flash Lite; Ministral 3 8B/3B | Long documents, context lengths, factuality, and tokenizer differences can change suitability. Low cost choices need a factuality test set. |
| Code generation | GPT 6.3 Astra; Claude Fable 5.2; Claude Opus 5.5; Mistral Medium 3.5; DeepSeek V4 Pro | GPT 6.2 Sol; Claude Sonnet 5.5; Mistral Large 4; DeepSeek V4.1 Flash | GPT 6.1 Terra; GPT OSS 20B | Provider descriptions position Fable for demanding reasoning and Opus for long running coding agents. Repository task success must be measured before a downgrade is recommended. |
| RAG / Q&A | GPT 6.3 Astra; Claude Opus 5.5; Mistral Medium 3.5; DeepSeek V4 Pro | GPT 6.2 Sol; Claude Sonnet 5.5; Mistral Small 4; DeepSeek V4.1 Flash | Gemini 3.1 Flash Lite; Ministral 3 14B/8B | Retrieval quality, chunking, citations, and context length can dominate model choice. The tier grouping is a test plan, not a ranking. |
| Agentic / multi step | GPT 6.3 Astra; Claude Fable 5.2; Claude Opus 5.5; Mistral Medium 3.5; DeepSeek V4 Pro | GPT 6.2 Sol; Claude Sonnet 5.5; DeepSeek V4.1 Flash; GPT OSS 120B | No default cheapest recommendation | Long horizon tool use needs measured task success. A low price model should not be recommended without tool use and failure recovery evaluation. |

## Source register

- OpenAI models and pricing: https://developers.openai.com/api/docs/pricing
- Claude model overview: https://platform.claude.com/docs/en/models/overview
- Claude Fable 5.2 model card: https://platform.claude.com/docs/en/models/fable-5-2/overview
- Claude Haiku 5.5 model card: https://platform.claude.com/docs/en/models/haiku-5-5/overview
- Anthropic model selection: https://platform.claude.com/docs/en/about-claude/models/choosing-a-model
- Gemini models and pricing: https://ai.google.dev/gemini-api/docs/pricing
- Mistral model catalog: https://docs.mistral.ai/models
- Mistral selection guide: https://docs.mistral.ai/models/model-selection-guide
- DeepSeek current API model list: https://api-docs.deepseek.com/api/list-models/
- DeepSeek pricing: https://api-docs.deepseek.com/quick_start/pricing/
- Groq supported models: https://console.groq.com/docs/models
- Groq GPT OSS 120B: https://console.groq.com/docs/model/openai/gpt-oss-120b
- Groq GPT OSS 20B: https://console.groq.com/docs/model/openai/gpt-oss-20b
- Groq Qwen 3.6 27B preview listing: https://console.groq.com/docs/models
- Together AI pricing and model catalog: https://www.together.ai/pricing

## Requirements before automatic recommendations

1. Select one public benchmark suite and version for each task family where possible.
2. Record model score, evaluation date, benchmark dataset/version, test split, prompting method, and source URL.
3. Do not compare scores from different benchmark suites as if they share one scale.
4. Define task family mappings and document proxy categories.
5. Populate MODEL_BENCHMARKS only after scores and sources have been verified.
6. Add tests for tier eligibility, exclusions, and deterministic tie breaking.

Until these steps are complete, the app intentionally returns no automatic model alternatives rather than inventing a quality match.
