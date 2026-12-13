import { describe, expect, it } from "vitest";
import { recommendModels } from "../recommendation-engine";
import type { CostWorkload } from "../cost-engine";

const workload: CostWorkload = {
  id: 1,
  provider: "Anthropic",
  model: "claude-sonnet-5-5",
  requests: 1000,
  inputTokens: 1800,
  outputTokens: 450,
  task: "summarisation",
  quality: "good_enough",
  repeatedPrefix: 35,
  batchShare: 60,
};

describe("Model recommendations", () => {
  it("does not invent recommendations without verified benchmark profiles", () => {
    expect(recommendModels(workload, 100)).toEqual([]);
  });

  it("returns no recommendations for zero or invalid current cost", () => {
    expect(recommendModels(workload, 0)).toEqual([]);
    expect(recommendModels(workload, -10)).toEqual([]);
    expect(recommendModels(workload, Number.NaN)).toEqual([]);
  });
});
