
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
    expect(pricing?.batchMultiplier).toBe(0.5);
  });

  it("uses the official Groq GPT OSS 120B pricing", () => {
    const pricing = getModelPricing("Groq", "openai/gpt-oss-120b");

    expect(pricing?.inputPerMillion).toBe(0.15);
    expect(pricing?.outputPerMillion).toBe(0.6);
    expect(pricing?.cachedInputPerMillion).toBe(0.075);
  });

  it("uses the standard GPT 5.4 mini price", () => {
    const pricing = getModelPricing("OpenAI", "gpt-5.4-mini");

    expect(pricing?.inputPerMillion).toBe(0.75);
    expect(pricing?.outputPerMillion).toBe(4.5);
    expect(pricing?.cachedInputPerMillion).toBe(0.075);
    expect(pricing?.batchMultiplier).toBe(0.5);
  });

  it("supports the Google Gemini provider alias", () => {
    const pricing = getModelPricing(
      "Google Gemini",
      "gemini-3.1-flash-lite"
    );

    expect(pricing?.inputPerMillion).toBe(0.25);
  });

  it("supports the older Mistral Small model name", () => {
    const pricing = getModelPricing("Mistral", "mistral-small-4");

    expect(pricing?.model).toBe("mistral-small-2603");
  });

  it("supports the older Mistral Large model name", () => {
    const pricing = getModelPricing("Mistral", "mistral-large-4");

    expect(pricing?.model).toBe("mistral-large-4-0");
  });

  it("uses official Ministral 3B pricing", () => {
    const pricing = getModelPricing("Mistral", "ministral-3b-2512");

    expect(pricing?.inputPerMillion).toBe(0.1);
    expect(pricing?.outputPerMillion).toBe(0.1);
    expect(pricing?.batchMultiplier).toBe(0.5);
  });

  it("records Gemini 3.8 Flash price validity", () => {
    const pricing = getModelPricing("Google", "gemini-3.8-flash");

    expect(pricing?.priceValidThrough).toBe("2026-12-31");
  });

  it("provides an official source and check date for every model", () => {
    const allModels = [
      ...PRICING_CATALOG,
      ...BENCHMARK_MODEL_PRICING,
    ];

    expect(allModels.length).toBeGreaterThan(0);

    for (const entry of allModels) {
      expect(entry.sourceUrl).toMatch(/^https:\/\//);
      expect(entry.checkedAt).toBe("2026-12-12");
      expect(Number.isFinite(entry.inputPerMillion)).toBe(true);
      expect(Number.isFinite(entry.outputPerMillion)).toBe(true);
      expect(entry.inputPerMillion).toBeGreaterThanOrEqual(0);
      expect(entry.outputPerMillion).toBeGreaterThanOrEqual(0);
    }
  });
});
