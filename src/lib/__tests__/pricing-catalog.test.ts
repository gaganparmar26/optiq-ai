import { describe, expect, it } from "vitest";

import {
  PRICING_CATALOG,
  BENCHMARK_MODEL_PRICING,
  getModelPricing,
} from "../pricing-catalog";

describe("Pricing catalog", () => {
  it("uses the standard GPT 6 Luna price", () => {
    const pricing = getModelPricing("OpenAI", "gpt-6-luna");

    expect(pricing?.inputPerMillion).toBe(0.1);
    expect(pricing?.outputPerMillion).toBe(0.5);
    expect(pricing?.cachedInputPerMillion).toBe(0.01);
    expect(pricing?.cacheWritePerMillion).toBe(0.125);
    expect(pricing?.batchMultiplier).toBe(0.5);
  });

  it("uses the current Groq GPT OSS 120B rates", () => {
    const pricing = getModelPricing("Groq", "openai/gpt-oss-120b");

    expect(pricing?.inputPerMillion).toBe(0.33);
    expect(pricing?.outputPerMillion).toBe(0.71);
    expect(pricing?.cachedInputPerMillion).toBe(0.17);
    expect(pricing?.batchMultiplier).toBe(0.5);
  });

  it("uses the current Groq GPT OSS 20B rates", () => {
    const pricing = getModelPricing("Groq", "openai/gpt-oss-20b");

    expect(pricing?.inputPerMillion).toBe(0.17);
    expect(pricing?.outputPerMillion).toBe(0.36);
    expect(pricing?.cachedInputPerMillion).toBe(0.09);
    expect(pricing?.batchMultiplier).toBe(0.5);
  });

  it("records the Groq Qwen 3.8 27B model as preview priced", () => {
    const pricing = getModelPricing("Groq", "qwen/qwen3.8-27b");

    expect(pricing?.inputPerMillion).toBe(0.8);
    expect(pricing?.outputPerMillion).toBe(4);
    expect(pricing?.cachedInputPerMillion).toBeUndefined();
    expect(pricing?.pricingNotes).toContain("Preview model");
  });

  it("uses the GPT 6.3 Astra flagship price", () => {
    const pricing = getModelPricing("OpenAI", "gpt-6.3-astra");

    expect(pricing?.inputPerMillion).toBe(8);
    expect(pricing?.outputPerMillion).toBe(40);
    expect(pricing?.cachedInputPerMillion).toBe(0.4);
    expect(pricing?.batchMultiplier).toBe(0.5);
  });

  it("supports the Google Gemini provider alias", () => {
    const pricing = getModelPricing(
      "Google Gemini",
      "gemini-3.1-flash-lite"
    );

    expect(pricing?.inputPerMillion).toBe(0.25);
    expect(pricing?.outputPerMillion).toBe(1.5);
  });

  it("uses the current Gemini 4 Carbon standard and batch rates", () => {
    const pricing = getModelPricing("Google", "gemini-4-carbon");

    expect(pricing?.inputPerMillion).toBe(4);
    expect(pricing?.outputPerMillion).toBe(20);
    expect(pricing?.batchMultiplier).toBe(0.5);
    expect(pricing?.cachedInputPerMillion).toBeUndefined();
    expect(pricing?.qualityTiers?.code).toBe("frontier");
    expect(pricing?.checkedAt).toBe("2026-12-16");
  });

  it("uses the current Gemini 4 Neon standard and batch rates", () => {
    const pricing = getModelPricing("Google", "gemini-4-neon");

    expect(pricing?.inputPerMillion).toBe(3);
    expect(pricing?.outputPerMillion).toBe(15);
    expect(pricing?.batchMultiplier).toBe(0.5);
    expect(pricing?.cachedInputPerMillion).toBeUndefined();
    expect(pricing?.qualityTiers?.code).toBe("balanced");
    expect(pricing?.checkedAt).toBe("2026-12-16");
  });

  it("uses the current Gemini 4 Hydrogen standard and batch rates", () => {
    const pricing = getModelPricing("Google", "gemini-4-hydrogen");

    expect(pricing?.inputPerMillion).toBe(1.5);
    expect(pricing?.outputPerMillion).toBe(7.5);
    expect(pricing?.batchMultiplier).toBe(0.5);
    expect(pricing?.cachedInputPerMillion).toBeUndefined();
    expect(pricing?.qualityTiers?.chat).toBe("economical");
    expect(pricing?.checkedAt).toBe("2026-12-16");
  });

  it("keeps deprecated Mistral Medium 3.5 out of recommendations", () => {
    const pricing = getModelPricing("Mistral", "mistral-medium-3-5");

    expect(pricing?.inputPerMillion).toBe(1.5);
    expect(pricing?.outputPerMillion).toBe(7.5);
    expect(pricing?.batchMultiplier).toBe(0.5);
    expect(pricing?.qualityTiers).toEqual({});
    expect(pricing?.deprecated).toBe(true);
  });

  it("supports the older Mistral Small model name", () => {
    const pricing = getModelPricing("Mistral", "mistral-small-4");

    expect(pricing?.model).toBe("mistral-small-2603");
    expect(pricing?.cachedInputPerMillion).toBeUndefined();
  });

  it("supports the older Mistral Large model name", () => {
    const pricing = getModelPricing("Mistral", "mistral-large-4");

    expect(pricing?.model).toBe("mistral-large-4-0");
    expect(pricing?.cachedInputPerMillion).toBe(0.07);
  });

  it("uses official Ministral 3B, 8B, and 14B model identifiers", () => {
    const model3b = getModelPricing("Mistral", "ministral-3b-2512");
    const model8b = getModelPricing("Mistral", "ministral-8b-2512");
    const model14b = getModelPricing("Mistral", "ministral-14b-2512");

    expect(model3b?.inputPerMillion).toBe(0.1);
    expect(model3b?.cachedInputPerMillion).toBeUndefined();
    expect(model3b?.cacheWritePerMillion).toBeUndefined();
    expect(model8b?.inputPerMillion).toBe(0.15);
    expect(model8b?.cachedInputPerMillion).toBeUndefined();
    expect(model8b?.cacheWritePerMillion).toBeUndefined();
    expect(model14b?.inputPerMillion).toBe(0.2);
    expect(model14b?.cachedInputPerMillion).toBeUndefined();
    expect(model14b?.cacheWritePerMillion).toBeUndefined();
    expect(model3b?.checkedAt).toBe("2026-12-16");
    expect(model8b?.checkedAt).toBe("2026-12-16");
    expect(model14b?.checkedAt).toBe("2026-12-16");
  });

  it("uses current Gemini 3.6 Flash standard and batch prices", () => {
    const pricing = getModelPricing("Google", "gemini-3.6-flash");

    expect(pricing?.inputPerMillion).toBe(0.75);
    expect(pricing?.outputPerMillion).toBe(3.75);
    expect(pricing?.batchMultiplier).toBe(0.5);
    expect(pricing?.cachedInputPerMillion).toBeUndefined();
    expect(pricing?.checkedAt).toBe("2026-12-16");
    expect(pricing?.priceValidThrough).toBe("2026-12-31");
  });

  it("keeps deprecated Gemini 3.5 Flash out of new recommendations", () => {
    const pricing = getModelPricing("Google", "gemini-3.5-flash");

    expect(pricing?.inputPerMillion).toBe(1.5);
    expect(pricing?.outputPerMillion).toBe(9);
    expect(pricing?.qualityTiers).toEqual({});
    expect(pricing?.deprecated).toBe(true);
    expect(pricing?.pricingNotes).toContain("automatically routed to Gemini 3.6 Flash");
  });

  it("does not list the superseded Gemini 3.8 Flash catalog entry", () => {
    expect(getModelPricing("Google", "gemini-3.8-flash")).toBeUndefined();
  });

  it("uses standard and long context Claude Haiku 5.5 rates", () => {
    const pricing = getModelPricing("Anthropic", "claude-haiku-5-5");

    expect(pricing?.inputPerMillion).toBe(0.1);
    expect(pricing?.outputPerMillion).toBe(0.5);
    expect(pricing?.longContextThresholdInputTokens).toBe(100_000);
    expect(pricing?.longContextInputPerMillion).toBe(0.5);
    expect(pricing?.longContextOutputPerMillion).toBe(2.5);
  });


  it("uses the current GPT 6.1 Terra standard and cache rates", () => {
    const pricing = getModelPricing("OpenAI", "gpt-6.1-terra");

    expect(pricing?.inputPerMillion).toBe(1);
    expect(pricing?.outputPerMillion).toBe(5);
    expect(pricing?.cachedInputPerMillion).toBe(0.05);
    expect(pricing?.cacheWritePerMillion).toBe(1.25);
  });

  it("uses Claude Fable 5.2 as the current high capability model", () => {
    const pricing = getModelPricing("Anthropic", "claude-fable-5-2");

    expect(pricing?.inputPerMillion).toBe(8);
    expect(pricing?.outputPerMillion).toBe(40);
    expect(pricing?.cachedInputPerMillion).toBe(0.2);
    expect(pricing?.cacheWritePerMillion).toBe(10);
    expect(pricing?.batchMultiplier).toBe(0.5);
  });

  it("uses Gemini 3.1 Pro Preview standard and long context prices", () => {
    const pricing = getModelPricing("Google", "gemini-3.1-pro-preview");

    expect(pricing?.inputPerMillion).toBe(2);
    expect(pricing?.outputPerMillion).toBe(12);
    expect(pricing?.longContextThresholdInputTokens).toBe(200_000);
    expect(pricing?.longContextInputPerMillion).toBe(4);
    expect(pricing?.longContextOutputPerMillion).toBe(18);
    expect(pricing?.qualityTiers).toEqual({});
  });

  it("provides a source and check date for every catalog entry", () => {
    const allModels = [
      ...PRICING_CATALOG,
      ...BENCHMARK_MODEL_PRICING,
    ];

    expect(allModels.length).toBeGreaterThan(0);

    for (const entry of allModels) {
      expect(entry.sourceUrl).toMatch(/^https:\/\//);
      expect(entry.checkedAt).toBe("2026-12-16");
      expect(Number.isFinite(entry.inputPerMillion)).toBe(true);
      expect(Number.isFinite(entry.outputPerMillion)).toBe(true);
      expect(entry.inputPerMillion).toBeGreaterThanOrEqual(0);
      expect(entry.outputPerMillion).toBeGreaterThanOrEqual(0);
    }
  });
});
