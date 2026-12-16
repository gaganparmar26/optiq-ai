import type { ModelPricing, QualityTier, TaskType } from "./cost-engine";

/**
 * Dated provider price snapshot.
 * All token prices are USD per 1 million tokens.
 *
 * cacheWriteFrequency is an explicit application assumption used to
 * estimate how often repeated prefixes are written versus read.
 * It is not a provider supplied statistic.
 */
export type PricingCatalogEntry = ModelPricing & {
  sourceUrl: string;
  checkedAt: string;
  pricingNotes?: string;
  priceValidThrough?: string;
  deprecated?: boolean;
};


/**
 * Documentation-based qualitative tiers. These are not benchmark scores.
 * The placements are explained with provider sources and judgement in
 * MODEL_TIERS.md. Missing tasks stay unclassified and cannot be recommended.
 */
const MODEL_TASK_TIERS: Record<string, Partial<Record<TaskType, QualityTier>>> = {
  "gpt-6.3-astra": {
    chat: "frontier", classification: "frontier", summarisation: "frontier",
    code: "frontier", rag: "frontier", agentic: "frontier",
  },
  "gpt-6.2-sol": {
    chat: "balanced", classification: "balanced", summarisation: "balanced",
    code: "balanced", rag: "balanced", agentic: "balanced",
  },
  "gpt-6.1-terra": {
    chat: "balanced", classification: "balanced", summarisation: "balanced",
    code: "balanced", rag: "balanced",
  },
  "gpt-6-luna": {
    chat: "economical", classification: "economical", summarisation: "economical",
  },
  "claude-fable-5-2": {
    chat: "frontier", classification: "frontier", summarisation: "frontier",
    code: "frontier", rag: "frontier", agentic: "frontier",
  },
  "claude-opus-5-5": {
    chat: "frontier", classification: "frontier", summarisation: "frontier",
    code: "frontier", rag: "frontier", agentic: "frontier",
  },
  "claude-sonnet-5-5": {
    chat: "balanced", classification: "balanced", summarisation: "balanced",
    code: "balanced", rag: "balanced", agentic: "balanced",
  },
  "claude-haiku-5-5": {
    chat: "economical", classification: "economical", summarisation: "economical",
  },
  "gemini-4-carbon": {
    chat: "frontier", classification: "frontier", summarisation: "frontier",
    code: "frontier", rag: "frontier", agentic: "frontier",
  },
  "gemini-4-neon": {
    chat: "balanced", classification: "balanced", summarisation: "balanced",
    code: "balanced", rag: "balanced", agentic: "balanced",
  },
  "gemini-4-hydrogen": {
    chat: "economical", classification: "economical", summarisation: "economical",
    code: "economical", rag: "economical", agentic: "economical",
  },
  "gemini-3.6-flash": {
    chat: "balanced", classification: "balanced", summarisation: "balanced",
    code: "balanced", rag: "balanced", agentic: "balanced",
  },
  "gemini-3.5-flash-lite": {
    chat: "economical", classification: "economical", summarisation: "economical",
    agentic: "economical",
  },
  "gemini-3.1-flash-lite": {
    chat: "economical", classification: "economical", summarisation: "economical",
  },
  "mistral-large-4-0": {
    chat: "frontier", classification: "balanced", summarisation: "frontier",
    code: "frontier", rag: "frontier", agentic: "frontier",
  },
  "mistral-small-2603": {
    chat: "balanced", classification: "balanced", summarisation: "balanced",
    code: "balanced", rag: "balanced",
  },
  "ministral-14b-2512": {
    chat: "balanced", classification: "balanced", summarisation: "balanced",
    code: "economical",
  },
  "ministral-8b-2512": {
    chat: "economical", classification: "economical", summarisation: "economical",
  },
  "ministral-3b-2512": {
    classification: "economical",
  },
  "deepseek-v4-pro": {
    chat: "balanced", classification: "balanced", summarisation: "balanced",
    code: "frontier", rag: "frontier", agentic: "frontier",
  },
  "deepseek-flash": {
    chat: "balanced", classification: "balanced", summarisation: "balanced",
    code: "balanced", rag: "balanced",
  },
  "openai/gpt-oss-120b": {
    chat: "balanced", classification: "balanced", summarisation: "balanced",
    code: "balanced", rag: "balanced",
  },
  "openai/gpt-oss-20b": {
    chat: "economical", classification: "economical", summarisation: "economical",
    code: "economical",
  },
  "deepseek-ai/DeepSeek-V4.1-Flash-1017": {
    chat: "balanced", classification: "balanced", summarisation: "balanced",
    code: "balanced", rag: "balanced",
  },
  "MiniMaxAI/MiniMax-M3.1-Flash": {
    chat: "balanced", classification: "balanced", summarisation: "balanced",
    code: "balanced",
  },
  "zai-org/GLM-5.3-Flash": {
    chat: "economical", classification: "economical", summarisation: "economical",
  },
};

const CHECKED_AT = "2026-12-16";
const ASSUMED_CACHE_WRITE_FREQUENCY = 10;

export const PRICING_CATALOG: PricingCatalogEntry[] = [
  {
    provider: "Anthropic",
    model: "claude-sonnet-5-5",
    qualityTiers: MODEL_TASK_TIERS["claude-sonnet-5-5"],
    inputPerMillion: 2,
    outputPerMillion: 10,
    cachedInputPerMillion: 0.1,
    cacheWritePerMillion: 2.5,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "5 minute cache write price. One hour cache writes are 2x base input. Batch API is 50% discounted. The write frequency is an application assumption.",
  },
  {
    provider: "Google",
    model: "gemini-3.1-flash-lite",
    qualityTiers: MODEL_TASK_TIERS["gemini-3.1-flash-lite"],
    inputPerMillion: 0.25,
    outputPerMillion: 1.5,
    batchMultiplier: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard paid text token rates. Batch rates are 50% of standard. Context caching also incurs token-hour storage fees, which this calculator does not yet model, so caching savings are disabled.",
  },
  {
    provider: "Mistral",
    model: "mistral-small-2603",
    qualityTiers: MODEL_TASK_TIERS["mistral-small-2603"],
    inputPerMillion: 0.15,
    outputPerMillion: 0.6,
    batchMultiplier: 0.5,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Mistral Small 4. The published cached input field is not available for this model, so prompt caching savings are disabled. Batch endpoint support is documented.",
  },
  {
    provider: "DeepSeek",
    model: "deepseek-flash",
    qualityTiers: MODEL_TASK_TIERS["deepseek-flash"],
    inputPerMillion: 0.3,
    outputPerMillion: 1.2,
    cachedInputPerMillion: 0.006,
    cacheWritePerMillion: 0.3,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Conservative peak rate. Off peak rate is $0.15 input / $0.60 output and $0.003 per million cache hit tokens. Peak periods are defined by DeepSeek. The write frequency is an application assumption.",
  },
  {
    provider: "DeepSeek",
    model: "deepseek-v4-pro",
    qualityTiers: MODEL_TASK_TIERS["deepseek-v4-pro"],
    inputPerMillion: 1.32,
    outputPerMillion: 3.96,
    cachedInputPerMillion: 0.044,
    cacheWritePerMillion: 1.32,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Conservative peak rate. Off peak rate is $0.66 input / $1.98 output and $0.022 per million cache hit tokens. The write frequency is an application assumption.",
  },
  {
    provider: "Groq",
    model: "openai/gpt-oss-20b",
    qualityTiers: MODEL_TASK_TIERS["openai/gpt-oss-20b"],
    inputPerMillion: 0.17,
    outputPerMillion: 0.36,
    cachedInputPerMillion: 0.09,
    cacheWritePerMillion: 0.17,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    sourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Groq hosted OpenAI GPT OSS 20B. Batch API is 50% of synchronous pricing and does not stack with prompt caching. Cache write frequency is an application assumption.",
  },
  {
    provider: "Groq",
    model: "openai/gpt-oss-120b",
    qualityTiers: MODEL_TASK_TIERS["openai/gpt-oss-120b"],
    inputPerMillion: 0.33,
    outputPerMillion: 0.71,
    cachedInputPerMillion: 0.17,
    cacheWritePerMillion: 0.33,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    sourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Groq hosted OpenAI GPT OSS 120B. Correct current listed rates are $0.33 input, $0.71 output, and $0.17 cached input. Batch API is 50% of synchronous pricing and does not stack with prompt caching.",
  },
  {
    provider: "Together AI",
    model: "deepseek-ai/DeepSeek-V4.1-Flash-1017",
    qualityTiers: MODEL_TASK_TIERS["deepseek-ai/DeepSeek-V4.1-Flash-1017"],
    inputPerMillion: 0.3,
    outputPerMillion: 1.2,
    cachedInputPerMillion: 0.006,
    cacheWritePerMillion: 0.3,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    sourceUrl: "https://www.together.ai/models/deepseek-v4-1-flash-1017",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Together AI serverless hosted DeepSeek V4.1 Flash. These are Together AI rates, not direct DeepSeek API rates. Cache miss frequency is an application assumption.",
  },
  {
    provider: "Together AI",
    model: "MiniMaxAI/MiniMax-M3.1-Flash",
    qualityTiers: MODEL_TASK_TIERS["MiniMaxAI/MiniMax-M3.1-Flash"],
    inputPerMillion: 0.15,
    outputPerMillion: 0.6,
    cachedInputPerMillion: 0.015,
    cacheWritePerMillion: 0.15,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    sourceUrl: "https://www.together.ai/models/minimax-m3-1-flash",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Together AI serverless MiniMax M3.1 Flash. The listed cached input rate is $0.015 per MTok; because no separate cache write rate is listed, cache creation is modeled at the standard input rate using the 10% application write frequency assumption.",
  },
  {
    provider: "Together AI",
    model: "zai-org/GLM-5.3-Flash",
    qualityTiers: MODEL_TASK_TIERS["zai-org/GLM-5.3-Flash"],
    inputPerMillion: 0.15,
    outputPerMillion: 0.5,
    cachedInputPerMillion: 0.03,
    cacheWritePerMillion: 0.15,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    sourceUrl: "https://www.together.ai/models/glm-5-3-flash",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Together AI serverless GLM 5.3 Flash. The listed cached input rate is $0.03 per MTok; because no separate cache write rate is listed, cache creation is modeled at the standard input rate using the 10% application write frequency assumption.",
  },
];

/**
 * Additional comparison models.
 * Empty qualityTiers deliberately prevents unsupported benchmark claims.
 */
export const BENCHMARK_MODEL_PRICING: PricingCatalogEntry[] = [
  // OpenAI
  {
    provider: "OpenAI",
    model: "gpt-6.3-astra",
    qualityTiers: MODEL_TASK_TIERS["gpt-6.3-astra"],
    inputPerMillion: 8,
    outputPerMillion: 40,
    cachedInputPerMillion: 0.4,
    cacheWritePerMillion: 10,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard text rates: $8 input / $40 output. The 30 minute cache write rate is $10 and cached input is $0.40. Batch/Flex rates are shown separately by OpenAI.",
  },
  {
    provider: "OpenAI",
    model: "gpt-6.2-sol",
    qualityTiers: MODEL_TASK_TIERS["gpt-6.2-sol"],
    inputPerMillion: 2,
    outputPerMillion: 10,
    cachedInputPerMillion: 0.1,
    cacheWritePerMillion: 2.5,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard text rates: $2 input / $10 output. The 30 minute cache write rate is $2.50 and cached input is $0.10.",
  },
  {
    provider: "OpenAI",
    model: "gpt-6.1-terra",
    qualityTiers: MODEL_TASK_TIERS["gpt-6.1-terra"],
    inputPerMillion: 1,
    outputPerMillion: 5,
    cachedInputPerMillion: 0.05,
    cacheWritePerMillion: 1.25,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard short-context rate: $1 input / $5 output. Cached input is $0.05 and 30 minute cache writes are $1.25. Long-context rates are higher; the workload form does not yet capture context-length distributions.",
  },
  {
    provider: "OpenAI",
    model: "gpt-6-luna",
    qualityTiers: MODEL_TASK_TIERS["gpt-6-luna"],
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
    cachedInputPerMillion: 0.01,
    cacheWritePerMillion: 0.125,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard text rates: $0.10 input / $0.50 output. The 30 minute cache write rate is $0.125 and cached input is $0.01.",
  },

  // Anthropic
  {
    provider: "Anthropic",
    model: "claude-fable-5-2",
    qualityTiers: MODEL_TASK_TIERS["claude-fable-5-2"],
    inputPerMillion: 8,
    outputPerMillion: 40,
    cachedInputPerMillion: 0.2,
    cacheWritePerMillion: 10,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    sourceUrl: "https://platform.claude.com/docs/en/models/fable-5-2/overview",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Claude Fable 5.2. Five minute cache write $10, one hour cache write $16, cache read $0.20, and batch input/output $4/$20 per MTok. The calculator uses the five minute write price and a 10% write-frequency assumption.",
  },
  {
    provider: "Anthropic",
    model: "claude-opus-5-5",
    qualityTiers: MODEL_TASK_TIERS["claude-opus-5-5"],
    inputPerMillion: 4,
    outputPerMillion: 20,
    cachedInputPerMillion: 0.2,
    cacheWritePerMillion: 5,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard price is $4 input / $20 output. Five minute cache writes are $5, one hour writes are $8, and cache hits are $0.20. Batch API is 50% discounted.",
  },
  {
    provider: "Anthropic",
    model: "claude-haiku-5-5",
    qualityTiers: MODEL_TASK_TIERS["claude-haiku-5-5"],
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
    cachedInputPerMillion: 0.01,
    cacheWritePerMillion: 0.125,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    longContextThresholdInputTokens: 100_000,
    longContextInputPerMillion: 0.5,
    longContextOutputPerMillion: 2.5,
    longContextCachedInputPerMillion: 0.05,
    longContextCacheWritePerMillion: 0.625,
    batchMultiplier: 0.5,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard rates apply up to 100,000 input tokens per request: $0.10/$0.50. Requests above 100,000 input tokens use $0.50/$2.50, $0.05 cache reads, and $0.625 five minute cache writes. This calculator selects the rate using average input tokens per request; mixed prompt lengths around the threshold need a distribution input for exact billing.",
  },

  // Google
  {
    provider: "Google",
    model: "gemini-4-carbon",
    qualityTiers: MODEL_TASK_TIERS["gemini-4-carbon"],
    inputPerMillion: 4,
    outputPerMillion: 20,
    batchMultiplier: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Gemini 4 Carbon Standard paid tier is $4 input / $20 output per MTok; Batch is $2 / $10. Google charges implicit cached input at $0.20, but does not support explicit cache creation controls for this model. Optiq AI does not claim repeat-prefix savings for implicit caching. From 2027-01-12, cache write pricing changes to 1.25x base input; this optimizer does not model that future cache-write path.",
  },
  {
    provider: "Google",
    model: "gemini-4-neon",
    qualityTiers: MODEL_TASK_TIERS["gemini-4-neon"],
    inputPerMillion: 3,
    outputPerMillion: 15,
    batchMultiplier: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Gemini 4 Neon Standard paid tier is $3 input / $15 output per MTok; Batch is $1.50 / $7.50. Google lists $0.15 for implicit cached input only. Since the input form cannot control or verify implicit cache hits, caching savings are not modeled. From 2027-01-12, cache write pricing changes to 1.25x base input; this optimizer does not model that future cache-write path.",
  },
  {
    provider: "Google",
    model: "gemini-4-hydrogen",
    qualityTiers: MODEL_TASK_TIERS["gemini-4-hydrogen"],
    inputPerMillion: 1.5,
    outputPerMillion: 7.5,
    batchMultiplier: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Gemini 4 Hydrogen Standard paid tier is $1.50 input / $7.50 output per MTok; Batch is $0.75 / $3.75. Google lists $0.075 for implicit cached input only. Since the input form cannot control or verify implicit cache hits, caching savings are not modeled. From 2027-01-12, cache write pricing changes to 1.25x base input; this optimizer does not model that future cache-write path.",
  },
  {
    provider: "Google",
    model: "gemini-3.5-flash-lite",
    qualityTiers: MODEL_TASK_TIERS["gemini-3.5-flash-lite"],
    inputPerMillion: 0.3,
    outputPerMillion: 2.5,
    batchMultiplier: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard paid text rates are $0.30 input / $2.50 output. Batch rates are $0.15 / $1.25. Context caching costs $0.03 per million cached tokens plus $1 per million tokens per hour of storage; caching savings are disabled because storage duration is not captured.",
  },
  {
    provider: "Google",
    model: "gemini-3.6-flash",
    qualityTiers: MODEL_TASK_TIERS["gemini-3.6-flash"],
    inputPerMillion: 0.75,
    outputPerMillion: 3.75,
    batchMultiplier: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    priceValidThrough: "2026-12-31",
    pricingNotes:
      "Standard paid text rates through 2026-12-31 are $0.75 input / $3.75 output; batch is modeled at 50% of standard. Google lists $0.075 cached input plus $0.50 per million tokens per hour of cache storage through 2026-12-31. From 2027-01-01 standard rates rise to $1.50 / $7.50 and cache storage to $1.00; update this dated snapshot before that change. Caching savings are disabled because storage duration is not captured.",
  },
  {
    provider: "Google",
    model: "gemini-3.5-flash",
    qualityTiers: {},
    deprecated: true,
    inputPerMillion: 1.5,
    outputPerMillion: 9,
    batchMultiplier: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Deprecated on 2026-10-08. Google states requests using this identifier are automatically routed to Gemini 3.6 Flash. Retained with its last listed standard rates for historical workload estimates only; excluded from new workload choices and model recommendations. Use gemini-3.6-flash for new workloads. The historical cache and batch rates are not treated as current Gemini 3.6 Flash pricing.",
  },

  {
    provider: "Google",
    model: "gemini-3.1-pro-preview",
    qualityTiers: {},
    inputPerMillion: 2,
    outputPerMillion: 12,
    longContextThresholdInputTokens: 200_000,
    longContextInputPerMillion: 4,
    longContextOutputPerMillion: 18,
    batchMultiplier: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Preview model. Standard rates are $2 input / $12 output up to 200k prompt tokens and $4 / $18 above 200k. Cache and storage charges are excluded from the optimizer because cache storage duration is not captured. Kept out of automatic recommendations while Preview.",
  },

  // Groq preview model: available for evaluation, not a production tier.
  {
    provider: "Groq",
    model: "qwen/qwen3.8-27b",
    qualityTiers: {},
    inputPerMillion: 0.8,
    outputPerMillion: 4,
    sourceUrl: "https://console.groq.com/docs/models",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Preview model listed by Groq at $0.80 input / $4.00 output per MTok. Groq states Preview models are for evaluation and may be changed or discontinued; it has no task quality tier and is excluded from automatic recommendations.",
  },

  // Mistral
  {
    provider: "Mistral",
    model: "mistral-medium-3-5",
    qualityTiers: {},
    deprecated: true,
    inputPerMillion: 1.5,
    outputPerMillion: 7.5,
    batchMultiplier: 0.5,
    sourceUrl: "https://docs.mistral.ai/getting-started/models/compare?models=mistral-next",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Deprecated since 2026-10-31. Mistral's lifecycle policy gives General Availability models a six month deprecation notice; confirm the retirement date on the current provider model page before migration. The last published standard rate shown in Mistral's model comparison documentation is $1.50 input / $7.50 output per MTok. Retained only for existing workload estimates and excluded from recommendations. Use Mistral Large 4 for new integrations.",
  },
  {
    provider: "Mistral",
    model: "mistral-large-4-0",
    qualityTiers: MODEL_TASK_TIERS["mistral-large-4-0"],
    inputPerMillion: 0.7,
    outputPerMillion: 2.1,
    cachedInputPerMillion: 0.07,
    cacheWritePerMillion: 0.7,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Mistral Large 4: $0.70 input / $2.10 output / $0.07 cached input. Cache write frequency is an application assumption.",
  },
  {
    provider: "Mistral",
    model: "ministral-14b-2512",
    qualityTiers: MODEL_TASK_TIERS["ministral-14b-2512"],
    inputPerMillion: 0.2,
    outputPerMillion: 0.2,
    batchMultiplier: 0.5,
    sourceUrl: "https://docs.mistral.ai/models/model-cards/ministral-3-14b-25-12",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Ministral 3 14B lists standard input / output rates of $0.20 / $0.20 per MTok. The current Mistral price table does not list a cached input rate for this model, so the calculator does not estimate prompt cache savings for it.",
  },
  {
    provider: "Mistral",
    model: "ministral-8b-2512",
    qualityTiers: MODEL_TASK_TIERS["ministral-8b-2512"],
    inputPerMillion: 0.15,
    outputPerMillion: 0.15,
    batchMultiplier: 0.5,
    sourceUrl: "https://docs.mistral.ai/models/model-cards/ministral-3-8b-25-12",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Ministral 3 8B lists standard input / output rates of $0.15 / $0.15 per MTok. The current Mistral price table does not list a cached input rate for this model, so the calculator does not estimate prompt cache savings for it.",
  },
  {
    provider: "Mistral",
    model: "ministral-3b-2512",
    qualityTiers: MODEL_TASK_TIERS["ministral-3b-2512"],
    inputPerMillion: 0.1,
    outputPerMillion: 0.1,
    batchMultiplier: 0.5,
    sourceUrl: "https://docs.mistral.ai/models/model-cards/ministral-3-3b-25-12",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Ministral 3 3B lists standard input / output rates of $0.10 / $0.10 per MTok. The current Mistral price table does not list a cached input rate for this model, so the calculator does not estimate prompt cache savings for it.",
  },
];

const MODEL_ID_ALIASES: Record<string, string> = {
  "mistral-small-4": "mistral-small-2603",
  "mistral-large-4": "mistral-large-4-0",
  "ministral-3-14b-2512": "ministral-14b-2512",
  "ministral-3-8b-2512": "ministral-8b-2512",
};

export function getModelPricing(
  provider: string,
  model: string
): PricingCatalogEntry | undefined {
  const normalizedProvider =
    provider.trim().toLowerCase() === "google gemini"
      ? "google"
      : provider.trim().toLowerCase();

  const normalizedModel =
    MODEL_ID_ALIASES[model.trim().toLowerCase()] ?? model.trim();

  return [...PRICING_CATALOG, ...BENCHMARK_MODEL_PRICING].find(
    (entry) =>
      entry.provider.toLowerCase() === normalizedProvider &&
      entry.model.toLowerCase() === normalizedModel.toLowerCase()
  );
}
