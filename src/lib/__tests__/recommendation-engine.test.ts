import { describe, expect, it } from "vitest";
import { recommendModels } from "../recommendation-engine";
import type { CostWorkload } from "../cost-engine";

const workload: CostWorkload = {
  id: 1,
  provider: "OpenAI",
  model: "gpt-6.3-astra",
  requests: 1000,
  inputTokens: 2000,
  outputTokens: 500,
  task: "code",
  quality: "frontier",
  repeatedPrefix: 0,
  batchShare: 0,
};

describe("Model recommendation engine", () => {
  it("returns no recommendations for an invalid or zero current cost", () => {
    expect(recommendModels(workload, 0)).toEqual([]);
    expect(recommendModels(workload, -1)).toEqual([]);
    expect(recommendModels(workload, Number.NaN)).toEqual([]);
  });

  it("returns at most three cheaper frontier candidates with task tier evidence", () => {
    const recommendations = recommendModels(workload, 100);

    expect(recommendations.length).toBeGreaterThan(0);
    expect(recommendations.length).toBeLessThanOrEqual(3);

    for (const item of recommendations) {
      expect(item.monthlyCost).toBeLessThan(100);
      expect(item.qualityTier).toBe("frontier");
      expect(item.reason.toLowerCase()).toContain("code generation");
      expect(item.tradeoff.length).toBeGreaterThan(10);
    }
  });

  it("does not recommend economical models for a good enough requirement", () => {
    const recommendations = recommendModels({
      ...workload,
      quality: "good_enough",
      task: "classification",
    }, 100);

    expect(recommendations.length).toBeGreaterThan(0);
    expect(recommendations.every((item) => item.qualityTier !== "economical")).toBe(true);
  });

  it("allows economical models only when the user selects cheapest that works", () => {
    const recommendations = recommendModels({
      ...workload,
      quality: "cheapest",
      task: "classification",
    }, 100);

    expect(recommendations.some((item) => item.qualityTier === "economical")).toBe(true);
  });

  it("never recommends preview models without an explicit task tier", () => {
    const recommendations = recommendModels({
      ...workload,
      quality: "cheapest",
      task: "chat",
    }, 100);

    expect(
      recommendations.some((item) => item.model === "qwen/qwen3.8-27b")
    ).toBe(false);
  });

  it("never recommends deprecated models even when a tier is assigned", () => {
    const recommendations = recommendModels(workload, 100, [
      {
        provider: "Mistral",
        model: "mistral-medium-3-5",
        inputPerMillion: 1,
        outputPerMillion: 1,
        qualityTiers: { code: "frontier" },
        deprecated: true,
      },
    ]);

    expect(recommendations).toEqual([]);
  });

  it("sorts recommendations by monthly cost ascending", () => {
    const recommendations = recommendModels({
      ...workload,
      quality: "cheapest",
      task: "classification",
    }, 100);

    const costs = recommendations.map((item) => item.monthlyCost);
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
  });
});
