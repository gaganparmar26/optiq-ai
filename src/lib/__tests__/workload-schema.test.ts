import { describe, expect, it } from "vitest";
import { workloadSchema, workloadIntakeSchema } from "../workload-schema";

const validWorkload = {
  provider: "OpenAI",
  model: "gpt-5.4-mini",
  requests: 1000,
  inputTokens: 500,
  outputTokens: 200,
  task: "chat" as const,
  quality: "good_enough" as const,
  repeatedPrefix: 30,
  batchShare: 20,
};

describe("Workload schema validation", () => {
  it("accepts a valid workload", () => {
    expect(workloadSchema.safeParse(validWorkload).success).toBe(true);
  });

  it("rejects negative requests and invalid task types", () => {
    expect(
      workloadIntakeSchema.safeParse({
        workloads: [
          { ...validWorkload, requests: -10 },
          { ...validWorkload, task: "invalid" },
        ],
      }).success
    ).toBe(false);
  });
});
