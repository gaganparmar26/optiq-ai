import { describe, expect, it } from "vitest";
import { aiIntakeResponseSchema } from "../ai-intake-schema";

const validResponse = {
  workloads: [
    {
      provider: "OpenAI",
      model: "gpt-6-luna",
      requests: 10000,
      inputTokens: 1200,
      outputTokens: 350,
      task: "chat",
      quality: "good_enough",
      repeatedPrefix: 30,
      batchShare: 20,
      inferredFields: ["quality"],
    },
  ],
};

describe("AI intake response schema", () => {
  it("accepts a valid structured workload response", () => {
    expect(aiIntakeResponseSchema.safeParse(validResponse).success).toBe(true);
  });

  it("rejects out of range percentages", () => {
    const invalid = {
      workloads: [{ ...validResponse.workloads[0], repeatedPrefix: 140 }],
    };
    expect(aiIntakeResponseSchema.safeParse(invalid).success).toBe(false);
  });

  it("rejects unknown task and quality values", () => {
    const invalid = {
      workloads: [{
        ...validResponse.workloads[0],
        task: "sentiment_without_context",
        quality: "bestest",
      }],
    };
    expect(aiIntakeResponseSchema.safeParse(invalid).success).toBe(false);
  });

  it("allows unknown values only when represented as null", () => {
    const partial = {
      workloads: [{
        ...validResponse.workloads[0],
        provider: null,
        model: null,
        requests: null,
        inputTokens: null,
        outputTokens: null,
        task: null,
        quality: null,
        repeatedPrefix: null,
        batchShare: null,
        inferredFields: [],
      }],
    };
    expect(aiIntakeResponseSchema.safeParse(partial).success).toBe(true);
  });

  it("normalizes common Gemini task and quality wording", () => {
    const generated = {
      workloads: [{
        ...validResponse.workloads[0],
        task: "summarization",
        quality: "balanced",
      }],
    };
    const result = aiIntakeResponseSchema.safeParse(generated);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.workloads[0].task).toBe("summarisation");
      expect(result.data.workloads[0].quality).toBe("good_enough");
    }
  });

  it("normalizes numeric strings, percentages, omitted optional unknowns, and snake case keys", () => {
    const generated = {
      workloads: [{
        provider: "Anthropic",
        model: "claude",
        requests: "10,000",
        input_tokens: "1,200",
        output_tokens: "350",
        task_type: "code generation",
        quality_tier: "frontier",
        repeated_prefix_percentage: "30%",
        batch_share_percentage: 20,
        inferred_fields: ["input_tokens", "quality", "not a field"],
      }],
    };
    const result = aiIntakeResponseSchema.safeParse(generated);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.workloads[0]).toMatchObject({
        requests: 10000,
        inputTokens: 1200,
        outputTokens: 350,
        task: "code",
        quality: "frontier",
        repeatedPrefix: 30,
        batchShare: 20,
        inferredFields: ["inputTokens", "quality"],
      });
    }
  });

  it("fills missing fields with null instead of rejecting the whole extraction", () => {
    const generated = {
      workloads: [{
        provider: "OpenAI",
        model: "unknown",
        requests: 1000,
        task: "chat",
      }],
    };
    const result = aiIntakeResponseSchema.safeParse(generated);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.workloads[0]).toMatchObject({
        provider: "OpenAI",
        model: null,
        requests: 1000,
        inputTokens: null,
        outputTokens: null,
        task: "chat",
        quality: null,
        repeatedPrefix: null,
        batchShare: null,
        inferredFields: [],
      });
    }
  });
});
