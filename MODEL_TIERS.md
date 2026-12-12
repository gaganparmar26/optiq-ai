# Model Tiers

## Purpose and trust boundary

This document records a qualitative, provisional grouping for product reasoning. It uses provider descriptions and official model documentation. It does not claim that model scores across vendors are directly comparable.

The application recommendation engine remains conservative: \`MODEL_BENCHMARKS\` is empty until task level benchmark results have been collected with their source, benchmark version, evaluation settings, and date. The current UI therefore does not invent top three recommendations.

## Selectable provider coverage

The analyzer exposes six provider selections required by the brief: OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Together AI. Together AI provides hosted open weight models. Groq remains in the price catalog as an additional source, but is not in the selectable MVP provider list because only two public priced production text models are currently listed in its production catalog.

| Provider | Higher capability / flagship candidates | Balanced candidates | Lower cost candidates | Coverage note |
|---|---|---|---|---|
| OpenAI | GPT 6.3 Astra | GPT 6.2 Sol | GPT 6.1 Terra; GPT 6 Luna; GPT 5.4 Mini | Four current standard price points are available in the catalog. Long context rates are higher on some models; the form does not yet capture context length distribution. |
| Anthropic | Claude Fable 5.2 | Claude Opus 5.5; Claude Sonnet 5.5 | Claude Haiku 5.5 | Haiku has a per request 100k input token pricing threshold. The engine chooses by the average input tokens entered, so distributions across the threshold need more input detail. |
| Google Gemini | Gemini 3.8 Flash | Gemini 3.5 Flash Lite | Gemini 3.1 Flash Lite | Gemini context caching also incurs a storage fee. The app does not show caching savings for Google until storage duration is modelled. |
| Mistral | Mistral Medium 3.5 | Mistral Large 4; Mistral Small 4; Ministral 3 14B | Ministral 3 8B; Ministral 3 3B | The catalog includes current Medium/Small releases and the three Ministral 3 size variants. |
| DeepSeek | DeepSeek V4 Pro | DeepSeek V4.1 Flash | No separate smaller current API model is listed | DeepSeek's current first party API model list exposes two current identifiers. A third model is not fabricated or represented as current. |
| Together AI | DeepSeek V4.1 Flash 1017 | MiniMax M3.1 Flash | GLM 5.3 Flash | These are hosted serverless model listings priced by Together AI. DeepSeek and GLM are open weight choices, satisfying the hosted open weight provider requirement. |

Groq price records are retained in \`pricing-catalog.ts\` for possible future use, but are not selectable because the current production price page does not show three public priced general purpose text models. This avoids suggesting that Enterprise/Contact Sales models have known public rates.

## Task level qualitative map

These are candidates for evaluation, not automatic score assignments. The current recommendation engine must remain empty until each placement has comparable task level benchmark evidence.

| Task | Higher capability candidates | Balanced candidates | Lower cost candidates | Evidence and judgment |
|---|---|---|---|---|
| Chat | GPT 6.3 Astra; Claude Fable 5.2; Claude Opus 5.5; Mistral Medium 3.5 | GPT 6.2 Sol; Claude Sonnet 5.5; Mistral Large 4; DeepSeek V4.1 Flash | GPT 6.1 Terra; GPT 6 Luna; Claude Haiku 5.5; Gemini 3.1 Flash Lite; Ministral 3 3B | Provider documents identify capability and latency positioning. This is an initial qualitative map; factuality and domain quality still require a fixed evaluation set. |
| Classification / extraction | GPT 6.3 Astra; Claude Opus 5.5 | Claude Haiku 5.5; Gemini 3.5 Flash Lite; Mistral Small 4; GLM 5.3 Flash | GPT 6 Luna; Gemini 3.1 Flash Lite; Ministral 3 3B | Anthropic positions Haiku for high volume classification and extraction. Google positions Flash Lite for simple data processing. Price alone is not proof of accuracy. |
| Summarisation | GPT 6.3 Astra; Claude Fable 5.2; Claude Opus 5.5; Mistral Medium 3.5 | GPT 6.2 Sol; Claude Sonnet 5.5; Gemini 3.5 Flash Lite; DeepSeek V4.1 Flash | GPT 6 Luna; Gemini 3.1 Flash Lite; Ministral 3 8B/3B | Long documents, context limits, factuality, and tokenizer differences affect suitability. Low cost models are candidates only for short or low risk summaries after testing. |
| Code generation | GPT 6.3 Astra; Claude Fable 5.2; Claude Opus 5.5; Mistral Medium 3.5; DeepSeek V4 Pro | GPT 6.2 Sol; Claude Sonnet 5.5; Mistral Large 4; DeepSeek V4.1 Flash | GPT 6.1 Terra; GPT OSS 20B (Groq catalog only) | Provider docs position Fable for demanding reasoning and Opus for long running agentic coding. Repository task success must be evaluated before recommending a cheaper code model. |
| RAG / Q&A | GPT 6.3 Astra; Claude Opus 5.5; Mistral Medium 3.5; DeepSeek V4 Pro | GPT 6.2 Sol; Claude Sonnet 5.5; Mistral Small 4; DeepSeek V4.1 Flash | Gemini 3.1 Flash Lite; Ministral 3 14B/8B | Retrieval quality, chunking, citations, and context length can dominate model choice. This grouping is a test plan, not a benchmark ranking. |
| Agentic / multi step | GPT 6.3 Astra; Claude Fable 5.2; Claude Opus 5.5; Mistral Medium 3.5; DeepSeek V4 Pro | GPT 6.2 Sol; Claude Sonnet 5.5; DeepSeek V4.1 Flash; GPT OSS 120B (Groq catalog only) | No default low cost recommendation | Provider descriptions position Fable for long horizon reasoning and Opus for complex agents. A small model is not recommended without tool use and task success evaluation. |

## Source register

- OpenAI current model and price catalog: https://developers.openai.com/api/docs/pricing
- Anthropic model overview: https://platform.claude.com/docs/en/models/overview
- Claude Fable 5.2 model card: https://platform.claude.com/docs/en/models/fable-5-2/overview
- Claude Haiku 5.5 model card: https://platform.claude.com/docs/en/models/haiku-5-5/overview
- Anthropic model selection: https://platform.claude.com/docs/en/about-claude/models/choosing-a-model
- Gemini model and price catalog: https://ai.google.dev/gemini-api/docs/pricing
- Mistral model catalog: https://docs.mistral.ai/models
- Mistral model selection guide: https://docs.mistral.ai/models/model-selection-guide
- DeepSeek current API model list: https://api-docs.deepseek.com/api/list-models/
- DeepSeek pricing: https://api-docs.deepseek.com/quick_start/pricing/
- Groq production and preview model list: https://console.groq.com/docs/models
- Together AI pricing and model catalog: https://www.together.ai/pricing

## What must happen before automatic recommendations

1. Select one public benchmark suite and version per task family where possible.
2. Record each model's score, evaluation date, benchmark dataset/version, test split, prompting method, and source URL.
3. Do not compare scores from different benchmark suites as if they shared a scale.
4. Map task families to benchmark categories and document proxy categories.
5. Populate \`src/lib/model-benchmarks.ts\` only after raw scores and sources have been verified.
6. Add tests for tier eligibility, model exclusions, and deterministic tie breaking.

Until those steps are complete, the app intentionally returns no automatic model alternatives rather than inventing a quality match.
