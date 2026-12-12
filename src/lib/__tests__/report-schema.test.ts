import { describe, expect, it } from "vitest";
import { createReportRequestSchema } from "../report-schema";

const validWorkload = {
  provider: "OpenAI",
  model: "gpt-5.4-mini",
  requests: 1000,
  inputTokens: 500,
  outputTokens: 200,
  task: "chat",
  quality: "good_enough",
  repeatedPrefix: 30,
  batchShare: 20,
};

describe("Report and lead schema", () => {
  it("accepts a report with a valid email and optional lead details", () => {
    const parsed = createReportRequestSchema.safeParse({
      workloads: [validWorkload],
      lead: {
        email: "engineer@example.com",
        companyName: "Example Systems",
        role: "Engineering Lead",
        monthlySpendBand: "250_1000",
        intent: "report",
      },
    });

    expect(parsed.success).toBe(true);
  });

  it("requires a valid email before saving a report", () => {
    expect(createReportRequestSchema.safeParse({
      workloads: [validWorkload],
      lead: { email: "not-an-email" },
    }).success).toBe(false);

    expect(createReportRequestSchema.safeParse({
      workloads: [validWorkload],
      lead: {},
    }).success).toBe(false);
  });

  it("rejects unknown lead intent, spend bands and extra properties", () => {
    expect(createReportRequestSchema.safeParse({
      workloads: [validWorkload],
      lead: {
        email: "engineer@example.com",
        intent: "send_everything",
      },
    }).success).toBe(false);

    expect(createReportRequestSchema.safeParse({
      workloads: [validWorkload],
      lead: {
        email: "engineer@example.com",
        monthlySpendBand: "one_million",
      },
    }).success).toBe(false);

    expect(createReportRequestSchema.safeParse({
      workloads: [validWorkload],
      lead: {
        email: "engineer@example.com",
        apiKey: "must-not-be-accepted",
      },
    }).success).toBe(false);
  });

  it("rejects an unknown workload model payload field", () => {
    expect(createReportRequestSchema.safeParse({
      workloads: [{ ...validWorkload, claimedSavings: 1_000_000 }],
      lead: { email: "engineer@example.com" },
    }).success).toBe(false);
  });
});
