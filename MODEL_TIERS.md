# Model Tiers

## Purpose and trust boundary

This document records a provisional, qualitative model grouping for product reasoning. It is based on public provider descriptions and model documentation, not a claim that scores from different providers are directly comparable. No numerical quality score is invented.

The application recommendation engine remains conservative: \`MODEL_BENCHMARKS\` is empty until comparable task level benchmark results have been collected and their source, benchmark version, date, and evaluation settings are recorded. Therefore the current UI correctly says that no verified task level benchmark match is available and does not show unsupported top three recommendations.

## Provider model coverage and current limitations

| Provider | Higher capability / flagship candidates | Balanced candidates | Lower cost candidates | Coverage note |
|---|---|---|---|---|
| OpenAI | GPT 6.3 Astra | GPT 6.2 Sol | GPT 6 Luna; GPT 5.4 Mini | Three current GPT 6 series price points are included. |
| Anthropic | Claude Opus 5.5 | Claude Sonnet 5.5 | Claude Haiku 5.5 | Haiku has a 100k prompt price threshold and the cost engine applies it using average input tokens. |
| Google Gemini | Gemini 3.8 Flash | Gemini 3.5 Flash Lite | Gemini 3.1 Flash Lite | Gemini cache storage charges are not modelled, so caching savings are disabled for these entries. |
| Mistral | Mistral Medium 3.5; Mistral Large 4 | Mistral Small 4; Ministral 3 14B | Ministral 3 8B; Ministral 3 3B | Model pages describe Medium 3.5 as frontier class for agentic and coding, Small 4 as hybrid instruct/reasoning/coding, and Ministral as compact efficient models. |
| DeepSeek | DeepSeek V4 Pro | DeepSeek V4.1 Flash | No separate smaller current API model is listed | DeepSeek's current API model list exposes two current model identifiers. Retired aliases are not counted as distinct models. |
| Groq | GPT OSS 120B | — | GPT OSS 20B | These are the two currently publicly priced developer tier GPT OSS entries used here. Other models marked Contact Sales are not priced in the public calculator. |
| Together AI | DeepSeek V4.1 Flash 1017 | MiniMax M3.1 Flash | GLM 5.3 Flash | These are hosted serverless models and use Together AI's own prices, not first party provider prices. |

## Task level qualitative map

These groups are a starting point for the evaluation plan. They are not yet machine enforced and must not be interpreted as benchmark verified quality equivalence.

| Task | Higher capability candidates | Balanced candidates | Lower cost candidates | Evidence and judgment |
|---|---|---|---|---|
| Chat | GPT 6.3 Astra; Claude Opus 5.5; Mistral Medium 3.5 | GPT 6.2 Sol; Claude Sonnet 5.5; Mistral Small 4; DeepSeek Flash | GPT 6 Luna; Claude Haiku 5.5; Gemini 3.1 Flash Lite; Ministral 3 8B/3B | Provider docs position Opus for demanding knowledge work, Medium 3.5 as frontier class, and Flash Lite / Ministral as efficient. Actual chat quality depends on the product's domain and should be checked with a fixed evaluation set. |
| Classification / extraction | GPT 6.3 Astra; Claude Sonnet 5.5 | Claude Haiku 5.5; Gemini 3.5 Flash Lite; Mistral Small 4; GLM 5.3 Flash | Gemini 3.1 Flash Lite; Ministral 3 3B; GPT OSS 20B | Anthropic describes Haiku for high volume classification and extraction. Google describes Flash Lite for simple data processing. This is a cost/latency fit, not proof of equal accuracy. |
| Summarisation | GPT 6.3 Astra; Claude Opus 5.5; Mistral Medium 3.5 | GPT 6.2 Sol; Claude Sonnet 5.5; Gemini 3.5 Flash Lite; DeepSeek Flash | GPT 6 Luna; Gemini 3.1 Flash Lite; Ministral 3 8B/3B | Long documents, factuality requirements, and context length materially affect quality. The low cost group is only a candidate for short or low risk summaries after evaluation. |
| Code generation | GPT 6.3 Astra; Claude Opus 5.5; Mistral Medium 3.5; DeepSeek V4 Pro | GPT 6.2 Sol; Claude Sonnet 5.5; Mistral Small 4; GPT OSS 120B | GPT OSS 20B; Ministral 3 14B | Provider docs explicitly position Opus for agentic coding, Medium 3.5 for coding, and DeepSeek Pro for the hardest reasoning and coding. Small model suitability must be proven on the user's languages and repository tasks. |
| RAG / Q&A | GPT 6.3 Astra; Claude Sonnet 5.5; Mistral Medium 3.5; DeepSeek V4 Pro | GPT 6.2 Sol; Mistral Small 4; DeepSeek Flash; GLM 5.3 Flash | Gemini 3.1 Flash Lite; Ministral 3 14B/8B | Retrieval quality, chunking, citations, and context length can dominate model choice. This grouping is a test plan, not a claim that one model has a better retrieval score. |
| Agentic / multi step | GPT 6.3 Astra; Claude Opus 5.5; Mistral Medium 3.5; DeepSeek V4 Pro | GPT 6.2 Sol; Claude Sonnet 5.5; DeepSeek Flash; GPT OSS 120B | No default low cost recommendation | Provider descriptions position Opus for long horizon agentic work, Medium 3.5 for agentic use, and DeepSeek Pro for difficult reasoning. A cheaper model is not recommended automatically without tool use and task success evaluation. |

## Source register

- OpenAI model and pricing descriptions: https://developers.openai.com/api/docs/pricing
- Anthropic model descriptions, cache pricing, and task positioning: https://platform.claude.com/docs/en/about-claude/pricing
- Gemini model descriptions and standard/batch pricing: https://ai.google.dev/gemini-api/docs/pricing
- Mistral model selection guide: https://docs.mistral.ai/models/model-selection-guide
- Mistral Medium 3.5 model card: https://docs.mistral.ai/models/model-cards/mistral-medium-3-5-26-04
- Mistral Small 4 model card: https://docs.mistral.ai/models/model-cards/mistral-small-4-0-26-03
- Ministral 3 14B model card: https://docs.mistral.ai/models/model-cards/ministral-3-14b-25-12
- Ministral 3 8B model card: https://docs.mistral.ai/models/model-cards/ministral-3-8b-25-12
- Ministral 3 3B model card: https://docs.mistral.ai/models/model-cards/ministral-3-3b-25-12
- DeepSeek current model list and model/pricing details: https://api-docs.deepseek.com/api/list-models/ and https://api-docs.deepseek.com/quick_start/pricing/
- Groq GPT OSS 120B card: https://console.groq.com/docs/model/openai/gpt-oss-120b
- Groq GPT OSS 20B card: https://console.groq.com/docs/model/openai/gpt-oss-20b
- Together AI model and pricing catalog: https://www.together.ai/pricing

## What must happen before automatic recommendations

1. Select one public benchmark suite and version per task family where possible.
2. Record each model's score, evaluation date, benchmark dataset/version, test split, prompting method, and source URL.
3. Do not compare scores from different benchmark suites as if they shared a scale.
4. Map task families to benchmark categories and document proxies where exact categories do not exist.
5. Populate \`src/lib/model-benchmarks.ts\` only after the raw score and source have been verified.
6. Add tests for tier eligibility, model exclusions, and deterministic tie breaking.

Until those steps are complete, the app intentionally returns no automatic model alternatives rather than inventing a quality match.
