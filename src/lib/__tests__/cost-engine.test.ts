import { describe, expect, it } from "vitest";
import {
  calculateBaseCost,
  calculateCachedInputCost,
  applyBatchDiscount,
  applyCommittedDiscount,
  calculateAnnualSavings,
  calculateCatalogWorkloadCost,
  type CostWorkload,
  type ModelPricing,
} from "../cost-engine";
import { getModelPricing } from "../pricing-catalog";

const workload: CostWorkload = {
  id: 1,
  provider: "OpenAI",
  model: "gpt-5.4-mini",
  requests: 100,
  inputTokens: 1000,
  outputTokens: 500,
  task: "chat",
  quality: "good_enough",
  repeatedPrefix: 0,
  batchShare: 0,
};

const pricing: ModelPricing = {
  provider: "Test",
  model: "test-model",
  inputPerMillion: 1,
  outputPerMillion: 2,
  qualityTiers: {},
};

describe("Cost engine", () => {
  it("resolves Google Gemini provider alias to Google pricing", () => {
    const result = calculateCatalogWorkloadCost({
      ...workload,
      provider: "Google Gemini",
      model: "gemini-3.1-flash-lite",
      requests: 1,
      inputTokens: 1_000_000,
      outputTokens: 0,
    });

    expect(result).not.toBeNull();
    expect(result!.currentMonthlyCost).toBeCloseTo(0.25);
  });

  it("calculates input and output costs", () => {
    const result = calculateBaseCost(workload, pricing);

    expect(result.inputCost).toBeCloseTo(0.1);
    expect(result.outputCost).toBeCloseTo(0.1);
    expect(result.total).toBeCloseTo(0.2);
  });

  it("calculates prompt caching savings", () => {
    expect(calculateCachedInputCost(100, 50, 1, 0.1)).toBeCloseTo(55);
  });

  it("includes cache writes and cache reads in prompt caching cost", () => {
    const result = calculateCachedInputCost(100, 50, 1, 0.1, 2.5, 10);
    expect(result).toBeCloseTo(67);
  });

  it("discounts only eligible batch traffic", () => {
    expect(applyBatchDiscount(100, 20, 0.5)).toBeCloseTo(90);
  });

  it("applies committed capacity discount", () => {
    expect(applyCommittedDiscount(100)).toBeCloseTo(80);
  });

  it("calculates annual savings safely", () => {
    expect(calculateAnnualSavings(100, 80)).toBe(240);
    expect(calculateAnnualSavings(80, 100)).toBe(0);
  });

  it("does not stack batch and commitment discounts on batch traffic", () => {
    const result = calculateCatalogWorkloadCost({
      ...workload,
      provider: "Anthropic",
      model: "claude-sonnet-5-5",
      requests: 1,
      inputTokens: 1_000_000,
      outputTokens: 0,
      batchShare: 50,
    });

    expect(result).not.toBeNull();
    expect(result!.currentMonthlyCost).toBeCloseTo(2);
    expect(result!.optimizedMonthlyCost).toBeCloseTo(1.3);
  });

  it("reports prompt caching savings separately", () => {
    const result = calculateCatalogWorkloadCost({
      ...workload,
      requests: 1,
      inputTokens: 1_000_000,
      outputTokens: 0,
      repeatedPrefix: 50,
    });

    expect(result).not.toBeNull();
    expect(result!.savingsBreakdown.promptCaching).toBeGreaterThan(0);
    expect(result!.savingsBreakdown.batchProcessing).toBe(0);
  });

  it("reports batch and commitment savings separately", () => {
    const result = calculateCatalogWorkloadCost({
      ...workload,
      provider: "Anthropic",
      model: "claude-sonnet-5-5",
      requests: 1,
      inputTokens: 1_000_000,
      outputTokens: 0,
      batchShare: 50,
    });

    expect(result).not.toBeNull();
    expect(result!.savingsBreakdown.batchProcessing).toBeCloseTo(0.5);
    expect(result!.savingsBreakdown.committedCapacity).toBeCloseTo(0.2);
  });

  it("keeps total lever savings equal to total monthly savings", () => {
    const result = calculateCatalogWorkloadCost({
      ...workload,
      provider: "Anthropic",
      model: "claude-sonnet-5-5",
      requests: 1,
      inputTokens: 1_000_000,
      outputTokens: 0,
      batchShare: 50,
    });

    expect(result).not.toBeNull();

    const totalBreakdown = Object.values(result!.savingsBreakdown)
      .reduce((sum, value) => sum + value, 0);

    expect(totalBreakdown).toBeCloseTo(result!.monthlySavings);
  });

  it("uses standard Claude Haiku pricing at exactly 100,000 input tokens", () => {
    const pricing = getModelPricing("Anthropic", "claude-haiku-5-5");
    expect(pricing).toBeDefined();

    const result = calculateBaseCost(
      {
        ...workload,
        requests: 1,
        inputTokens: 100_000,
        outputTokens: 10_000,
      },
      pricing!
    );

    expect(result.inputCost).toBeCloseTo(0.01);
    expect(result.outputCost).toBeCloseTo(0.005);
  });

  it("uses the published Claude Haiku long context price above 100,000 input tokens", () => {
    const pricing = getModelPricing("Anthropic", "claude-haiku-5-5");
    expect(pricing).toBeDefined();

    const result = calculateBaseCost(
      {
        ...workload,
        requests: 1,
        inputTokens: 100_001,
        outputTokens: 10_000,
      },
      pricing!
    );

    expect(result.inputCost).toBeCloseTo(0.02500025);
    expect(result.outputCost).toBeCloseTo(0.0125);
  });
});
