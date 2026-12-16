# Model Tiers

## How these tiers are used

Optiq AI assigns a qualitative tier per task. The tiers are based on the provider's published model descriptions, model cards, and the judgement recorded below. They are not numeric benchmark scores and they do not prove that two models produce equivalent answers.

The analyzer uses the tiers to find up to three lower cost alternatives that meet the visitor's selected quality requirement. Preview models have no automatic recommendation tier. Every suggested model should be tested against the team's own examples before production traffic is moved.

## Provider coverage

| Provider | Flagship or higher capability | Mid tier | Smaller or lower cost |
|---|---|---|---|
| OpenAI | GPT 6.3 Astra | GPT 6.2 Sol; GPT 6.1 Terra | GPT 6 Luna |
| Anthropic | Claude Fable 5.2; Claude Opus 5.5 | Claude Sonnet 5.5 | Claude Haiku 5.5 |
| Google Gemini | Gemini 4 Carbon | Gemini 4 Neon; Gemini 3.6 Flash | Gemini 4 Hydrogen; Gemini 3.5 Flash-Lite; Gemini 3.1 Flash-Lite |
| Mistral | Mistral Large 4 | Mistral Small 4; Ministral 3 14B | Ministral 3 8B; Ministral 3 3B |
| DeepSeek | DeepSeek V4 Pro | DeepSeek V4.1 Flash | No third current first party API model is listed |
| Groq | GPT OSS 120B | Not assigned | GPT OSS 20B |
| Together AI | DeepSeek V4.1 Flash 1017 | MiniMax M3.1 Flash | GLM 5.3 Flash |

Google Gemini 4 Carbon is the current flagship, Neon is a faster frontier-level alternative, and Hydrogen is the lower-cost current model for everyday coding and agentic workloads. The task placements below are qualitative judgements based on Google's descriptions, not measured benchmark equivalence. Gemini 3.6 Flash is now described as a previous-generation Flash model and is treated as balanced rather than frontier. Google deprecated Gemini 4 Argon effective 2026-12-15; existing requests route to Gemini 4 Carbon rates, so Argon is not offered as a new model. Gemini 3.1 Pro and Groq Qwen 3.8 are Preview models and have no quality tier in the executable catalog. The recommender excludes them. Mistral Medium 3.5 was deprecated on 2026-10-31; it remains in the price catalog only to read existing workload estimates, is hidden from new workload choices, and has no recommendation tier. Mistral Large 4 is the current replacement for new integrations. Gemini 3.5 Flash was deprecated on 2026-10-08 and Google routes requests using that identifier to Gemini 3.6 Flash. It is retained only as a historical catalog entry and is excluded from new choices and recommendations. DeepSeek's current API model list exposes two current model IDs, so the catalog does not invent a third first party model simply to fill a tier. Together AI is included separately because its hosted prices and service are different from DeepSeek's first party API.

## Task placements

### Chat

- **Frontier:** GPT 6.3 Astra, Claude Fable 5.2, Claude Opus 5.5, Gemini 4 Carbon, Gemini 4 Neon, Mistral Large 4.
- **Balanced:** GPT 6.2 Sol, GPT 6.1 Terra, Claude Sonnet 5.5, Gemini 3.6 Flash, DeepSeek V4.1 Flash, DeepSeek V4 Pro, Groq GPT OSS 120B, Together AI DeepSeek V4.1 Flash and MiniMax M3.1 Flash.
- **Economical:** GPT 6 Luna, Claude Haiku 5.5, Gemini 4 Hydrogen, Gemini 3.5 Flash-Lite and 3.1 Flash-Lite, Ministral 3 8B, Groq GPT OSS 20B, Together AI GLM 5.3 Flash.

The vendor descriptions position Astra, the higher Claude models, Gemini 4 Carbon, and Gemini 4 Neon for demanding work. Google describes Carbon as its most capable reasoning model and Neon as frontier-level for software engineering, knowledge work, and science. Gemini 3.6 Flash is a previous-generation balanced candidate, while Hydrogen is positioned for efficient everyday coding and agentic tasks. The smaller Flash-Lite and OSS models are treated as economical candidates, not interchangeable replacements.

### Classification and extraction

- **Frontier:** GPT 6.3 Astra, Claude Opus 5.5, Gemini 4 Carbon.
- **Balanced:** GPT 6.2 Sol, GPT 6.1 Terra, Claude Sonnet 5.5, Gemini 4 Neon, Gemini 3.6 Flash, Mistral Large 4, Mistral Small 4, DeepSeek V4.1 Flash, Groq GPT OSS 120B.
- **Economical:** GPT 6 Luna, Claude Haiku 5.5, Gemini 4 Hydrogen, Gemini 3.5 Flash-Lite and 3.1 Flash-Lite, Ministral 3 3B, Groq GPT OSS 20B, Together AI GLM 5.3 Flash.

Anthropic explicitly positions Haiku for classification, extraction, and routing. Google positions Flash-Lite for simple data processing. The other placements are cost and capability judgements that still need task-specific accuracy checks.

### Summarisation

- **Frontier:** GPT 6.3 Astra, Claude Fable 5.2, Claude Opus 5.5, Gemini 4 Carbon, Gemini 4 Neon, Mistral Large 4.
- **Balanced:** GPT 6.2 Sol, Claude Sonnet 5.5, Gemini 3.6 Flash, DeepSeek V4.1 Flash, DeepSeek V4 Pro.
- **Economical:** GPT 6 Luna, Claude Haiku 5.5, Gemini 4 Hydrogen, Gemini 3.5 Flash-Lite and 3.1 Flash-Lite, Ministral 3 8B, Groq GPT OSS 20B.

Long documents, factuality requirements, and context size matter more than the model label alone. Small models should only be used on summaries where omissions and unsupported statements have been measured.

### Code generation

- **Frontier:** GPT 6.3 Astra, Claude Fable 5.2, Claude Opus 5.5, Gemini 4 Carbon, Gemini 4 Neon, Mistral Large 4, DeepSeek V4 Pro.
- **Balanced:** GPT 6.2 Sol, GPT 6.1 Terra, Claude Sonnet 5.5, Gemini 3.6 Flash, Mistral Small 4, DeepSeek V4.1 Flash, Groq GPT OSS 120B.
- **Economical:** Gemini 4 Hydrogen, Groq GPT OSS 20B, Ministral 3 14B.

OpenAI positions Astra for coding and complex professional work; Anthropic positions Fable for demanding reasoning and Opus for long-running coding; Mistral lists Large 4 as a current general purpose model for demanding work; DeepSeek positions V4 Pro for difficult reasoning and coding. A code model should be checked on the team's own repository tasks before a downgrade.

### Retrieval augmented Q&A

- **Frontier:** GPT 6.3 Astra, Claude Fable 5.2, Claude Opus 5.5, Gemini 4 Carbon, Gemini 4 Neon, Mistral Large 4, DeepSeek V4 Pro.
- **Balanced:** GPT 6.2 Sol, Claude Sonnet 5.5, Gemini 3.6 Flash, Mistral Small 4, DeepSeek V4.1 Flash, Together AI DeepSeek V4.1 Flash.
- **Economical:** GPT 6 Luna, Claude Haiku 5.5, Gemini 4 Hydrogen, Gemini 3.5 Flash-Lite, Ministral 3 14B and 8B, Groq GPT OSS 20B.

Retrieval quality also depends on chunking, embedding choice, citations, and context construction. These tiers are starting candidates, not a measured RAG benchmark.

### Agentic and multi-step work

- **Frontier:** GPT 6.3 Astra, Claude Fable 5.2, Claude Opus 5.5, Gemini 4 Carbon, Gemini 4 Neon, Mistral Large 4, DeepSeek V4 Pro.
- **Balanced:** GPT 6.2 Sol, Claude Sonnet 5.5, Gemini 3.6 Flash, DeepSeek V4.1 Flash, Groq GPT OSS 120B.
- **Economical:** Gemini 4 Hydrogen, Gemini 3.5 Flash-Lite, Groq GPT OSS 20B.

A small model is not automatically routed into an agentic workflow. Tool selection, retries, and recovery from failed actions should be evaluated before using an economical model.

## Source register

- OpenAI models and current selection guide: https://developers.openai.com/api/docs/models and https://developers.openai.com/api/docs/guides/model-selection
- OpenAI prices: https://developers.openai.com/api/docs/pricing
- Anthropic current lineup: https://platform.claude.com/docs/en/models/overview
- Claude Fable 5.2: https://platform.claude.com/docs/en/models/fable-5-2/overview
- Claude Haiku 5.5: https://platform.claude.com/docs/en/models/haiku-5-5/overview
- Anthropic pricing and model choice: https://platform.claude.com/docs/en/about-claude/pricing and https://platform.claude.com/docs/en/about-claude/models/choosing-a-model
- Gemini models and pricing: https://ai.google.dev/gemini-api/docs/pricing
- Gemini API release notes and deprecations: https://ai.google.dev/gemini-api/docs/changelog
- Mistral model catalogue: https://docs.mistral.ai/models
- Mistral model selection guide: https://docs.mistral.ai/models/model-selection-guide
- Mistral model lifecycle and deprecation policy: https://docs.mistral.ai/inference/model-lifecycle
- DeepSeek current API models and prices: https://api-docs.deepseek.com/api/list-models/ and https://api-docs.deepseek.com/quick_start/pricing/
- Groq supported models and deprecations: https://console.groq.com/docs/models and https://console.groq.com/docs/deprecations
- Groq Qwen 3.8 27B: https://console.groq.com/docs/model/qwen/qwen3.8-27b
- Groq GPT OSS 20B and 120B: https://console.groq.com/docs/model/openai/gpt-oss-20b and https://console.groq.com/docs/model/openai/gpt-oss-120b
- Together AI hosted model pricing: https://www.together.ai/pricing

## Limitations and next validation

The quality tiers are currently qualitative. A future benchmark pass should select one public suite per task family, record the model version, dataset version, prompt setup, score and date, and avoid comparing numbers from different suites as if they share a scale. Until then, Optiq AI shows the source and trade off and asks the visitor to validate the candidate on their own examples.
