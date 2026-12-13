
import type { ModelPricing } from "./cost-engine";

/**
 * Provider pricing snapshot.
 * Every price is USD per 1 million tokens.
 *
 * Important:
 * Cache write frequency is an application assumption.
 * It is not a provider published workload statistic.
 *
 * This is a dated snapshot, not a live pricing feed.
 */
export type PricingCatalogEntry = ModelPricing & {
  sourceUrl: string;
  checkedAt: string;
  pricingNotes?: string;
  priceValidThrough?: string;
};

const CHECKED_AT = "2026-12-12";
const ASSUMED_CACHE_WRITE_FREQUENCY = 10;

/**
 * Main workload models.
 */
export const PRICING_CATALOG: PricingCatalogEntry[] = [
  {
    provider: "OpenAI",
    model: "gpt-5.4-mini",
    inputPerMillion: 0.75,
    outputPerMillion: 4.5,
    cachedInputPerMillion: 0.075,
    cacheWritePerMillion: 0.75,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://developers.openai.com/api/docs/models/gpt-5.4-mini",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard input and output rates. Batch API is 50% discounted. Cache miss frequency is modelled at 10% as an application assumption.",
  },
  {
    provider: "Anthropic",
    model: "claude-sonnet-5-5",
    inputPerMillion: 2,
    outputPerMillion: 10,
    cachedInputPerMillion: 0.1,
    cacheWritePerMillion: 2.5,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Uses the 5 minute prompt cache write rate. The one hour write rate is higher. Batch API receives a 50% discount.",
  },
  {
    provider: "Google",
    model: "gemini-3.1-flash-lite",
    inputPerMillion: 0.25,
    outputPerMillion: 1.5,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard paid text token rates. Caching savings are disabled because the current cost engine does not include cache storage duration charges.",
  },
  {
    provider: "Mistral",
    model: "mistral-small-2603",
    inputPerMillion: 0.15,
    outputPerMillion: 0.6,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Mistral Small 4. Official pricing does not list a cached input rate for this model. Batch API has a 50% discount.",
  },
  {
    provider: "DeepSeek",
    model: "deepseek-flash",
    inputPerMillion: 0.3,
    outputPerMillion: 1.2,
    cachedInputPerMillion: 0.006,
    cacheWritePerMillion: 0.3,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    qualityTiers: {},
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Conservative peak rates. Off peak rates are lower. Cache miss frequency is an application assumption.",
  },
  {
    provider: "DeepSeek",
    model: "deepseek-v4-pro",
    inputPerMillion: 1.32,
    outputPerMillion: 3.96,
    cachedInputPerMillion: 0.044,
    cacheWritePerMillion: 1.32,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    qualityTiers: {},
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Conservative peak rates. Off peak rates are lower. Cache miss frequency is an application assumption.",
  },
  {
    provider: "Groq",
    model: "openai/gpt-oss-20b",
    inputPerMillion: 0.17,
    outputPerMillion: 0.36,
    cachedInputPerMillion: 0.09,
    cacheWritePerMillion: 0.17,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    qualityTiers: {},
    sourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Groq hosted GPT OSS 20B pricing. Cache miss frequency is an application assumption.",
  },
  {
    provider: "Groq",
    model: "openai/gpt-oss-120b",
    inputPerMillion: 0.15,
    outputPerMillion: 0.6,
    cachedInputPerMillion: 0.075,
    cacheWritePerMillion: 0.15,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    qualityTiers: {},
    sourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Groq hosted GPT OSS 120B pricing. Cache miss frequency is an application assumption.",
  },
  {
    provider: "Together AI",
    model: "deepseek-ai/DeepSeek-V4.1-Flash-1017",
    inputPerMillion: 0.3,
    outputPerMillion: 1.2,
    cachedInputPerMillion: 0.006,
    cacheWritePerMillion: 0.3,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    qualityTiers: {},
    sourceUrl: "https://www.together.ai/models/deepseek-v4-1-flash-1017",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Together AI hosted pricing. This is not the direct DeepSeek API price schedule.",
  },
  {
    provider: "Together AI",
    model: "MiniMaxAI/MiniMax-M3.1-Flash",
    inputPerMillion: 0.15,
    outputPerMillion: 0.6,
    cachedInputPerMillion: 0.015,
    cacheWritePerMillion: 0.15,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    qualityTiers: {},
    sourceUrl: "https://www.together.ai/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Together AI serverless pricing. Cache miss frequency is an application assumption.",
  },
  {
    provider: "Together AI",
    model: "zai-org/GLM-5.3-Flash",
    inputPerMillion: 0.15,
    outputPerMillion: 0.5,
    cachedInputPerMillion: 0.03,
    cacheWritePerMillion: 0.15,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    qualityTiers: {},
    sourceUrl: "https://www.together.ai/models/glm-5-3-flash",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Together AI serverless pricing. Cache miss frequency is an application assumption.",
  },
];

/**
 * Additional models available for comparisons.
 *
 * Empty qualityTiers means no benchmark verified recommendation
 * is being claimed for these models yet.
 */
export const BENCHMARK_MODEL_PRICING: PricingCatalogEntry[] = [
  // OpenAI
  {
    provider: "OpenAI",
    model: "gpt-6.3-astra",
    inputPerMillion: 8,
    outputPerMillion: 40,
    cachedInputPerMillion: 0.4,
    cacheWritePerMillion: 10,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard pricing. Uses the 30 minute cache write rate. Batch API pricing is discounted.",
  },
  {
    provider: "OpenAI",
    model: "gpt-6.2-sol",
    inputPerMillion: 2,
    outputPerMillion: 10,
    cachedInputPerMillion: 0.1,
    cacheWritePerMillion: 2.5,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard pricing. Uses the 30 minute cache write rate. Batch API pricing is discounted.",
  },
  {
    provider: "OpenAI",
    model: "gpt-6-luna",
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
    cachedInputPerMillion: 0.01,
    cacheWritePerMillion: 0.125,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard pricing. Uses the 30 minute cache write rate. Batch API pricing is discounted.",
  },

  // Anthropic
  {
    provider: "Anthropic",
    model: "claude-opus-5-5",
    inputPerMillion: 4,
    outputPerMillion: 20,
    cachedInputPerMillion: 0.2,
    cacheWritePerMillion: 5,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://platform.claude.com/docs/en/models/opus-5-5/overview",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Uses 5 minute prompt cache write pricing. One hour cache write is more expensive. Batch API is 50% discounted.",
  },
  {
    provider: "Anthropic",
    model: "claude-haiku-5-5",
    inputPerMillion: 0.25,
    outputPerMillion: 1.25,
    cachedInputPerMillion: 0.025,
    cacheWritePerMillion: 0.3125,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Conservative long context price used for all requests. Actual price is $0.10/$0.50 up to 100,000 prompt tokens and $0.25/$1.25 above that. The current engine does not yet switch price at the threshold.",
  },

  // Google
  {
    provider: "Google",
    model: "gemini-3.5-flash-lite",
    inputPerMillion: 0.3,
    outputPerMillion: 2.5,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Standard paid text pricing. Context cache storage costs are not included in the current engine.",
  },
  {
    provider: "Google",
    model: "gemini-3.6-flash",
    inputPerMillion: 0.75,
    outputPerMillion: 3.75,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    priceValidThrough: "2026-12-31",
    pricingNotes:
      "Standard pricing snapshot. Recheck the rate from January 1, 2027.",
  },
  {
    provider: "Google",
    model: "gemini-3.8-flash",
    inputPerMillion: 0.75,
    outputPerMillion: 3.75,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedAt: CHECKED_AT,
    priceValidThrough: "2026-12-31",
    pricingNotes:
      "Standard rate through December 31, 2026. From January 1, 2027, standard pricing becomes $1.50 input and $7.50 output per MTok. Context cache storage fees are not included.",
  },

  // Mistral
  {
    provider: "Mistral",
    model: "mistral-large-4-0",
    inputPerMillion: 0.7,
    outputPerMillion: 2.1,
    cachedInputPerMillion: 0.07,
    cacheWritePerMillion: 0.7,
    cacheWriteFrequency: ASSUMED_CACHE_WRITE_FREQUENCY,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Mistral Large 4 API model ID. Cache miss frequency is an application assumption. Batch API is 50% discounted.",
  },
  {
    provider: "Mistral",
    model: "ministral-3b-2512",
    inputPerMillion: 0.1,
    outputPerMillion: 0.1,
    batchMultiplier: 0.5,
    qualityTiers: {},
    sourceUrl: "https://docs.mistral.ai/models/ministral-3-3b-25-12",
    checkedAt: CHECKED_AT,
    pricingNotes:
      "Smallest Ministral 3 model. Batch API is discounted by 50%.",
  },
];

const MODEL_ID_ALIASES: Record<string, string> = {
  "mistral-small-4": "mistral-small-2603",
  "mistral-large-4": "mistral-large-4-0",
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
