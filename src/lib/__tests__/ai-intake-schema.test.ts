import { describe, expect, it } from "vitest";
import { aiIntakeResponseSchema } from "../ai-intake-schema";

const validResponse = {
  workloads: [
    {
      provider: "OpenAI",
      model: "gpt-5.4-mini",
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
      workloads: [
        {
          ...validResponse.workloads[0],
          repeatedPrefix: 140,
        },
      ],
    };

    expect(aiIntakeResponseSchema.safeParse(invalid).success).toBe(false);
  });

  it("rejects unknown task and quality values", () => {
    const invalid = {
      workloads: [
        {
          ...validResponse.workloads[0],
          task: "sentiment",
          quality: "best",
        },
      ],
    };

    expect(aiIntakeResponseSchema.safeParse(invalid).success).toBe(false);
  });

  it("allows unknown values only when represented as null", () => {
    const partial = {
      workloads: [
        {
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
        },
      ],
    };

    expect(aiIntakeResponseSchema.safeParse(partial).success).toBe(true);
  });
});
