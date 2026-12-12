import { describe, expect, it } from "vitest";
import { buildPublicReportPayload } from "../report-payload";
import type { ValidatedWorkload } from "../workload-schema";

const workload: ValidatedWorkload = {
  provider: "OpenAI",
  model: "gpt-6.3-astra",
  requests: 10_000,
  inputTokens: 1200,
  outputTokens: 350,
  task: "chat",
  quality: "good_enough",
  repeatedPrefix: 30,
  batchShare: 20,
};

describe("Public report payload", () => {
  it("recalculates workload costs and creates a versioned public summary", () => {
    const report = buildPublicReportPayload(
      [workload],
      "2026-12-12T12:00:00.000Z"
    );

    expect(report.schemaVersion).toBe(1);
    expect(report.currency).toBe("USD");
    expect(report.createdAt).toBe("2026-12-12T12:00:00.000Z");
    expect(report.lines).toHaveLength(1);
    expect(report.lines[0].provider).toBe("OpenAI");
    expect(report.lines[0].model).toBe("gpt-6.3-astra");
    expect(report.totals.currentMonthlyCost).toBeGreaterThan(0);
    expect(report.totals.optimizedMonthlyCost).toBeGreaterThanOrEqual(0);
    expect(report.totals.annualSavings).toBeCloseTo(
      report.totals.monthlySavings * 12
    );
  });

  it("includes only public workload fields and never includes lead contact details", () => {
    const report = buildPublicReportPayload([workload]);
    const serialized = JSON.stringify(report);

    expect(serialized).not.toContain("email");
    expect(serialized).not.toContain("companyName");
    expect(serialized).not.toContain("role");
    expect(report).not.toHaveProperty("email");
    expect(report).not.toHaveProperty("companyName");
    expect(report).not.toHaveProperty("role");
  });

  it("records explicit assumptions and the catalog check date", () => {
    const report = buildPublicReportPayload([workload]);

    expect(report.assumptions.routingEasyRequestSharePct).toBe(20);
    expect(report.assumptions.committedCapacityDiscountPct).toBe(20);
    expect(report.assumptions.cacheWriteFrequencyPct).toBe(10);
    expect(report.assumptions.pricesCheckedOn).toBe("2026-12-12");
    expect(report.lines[0].pricingCheckedAt).toBe("2026-12-12");
  });

  it("refuses to publish a report when a model has no catalog price", () => {
    expect(() => buildPublicReportPayload([{
      ...workload,
      model: "unknown-unpriced-model",
    }])).toThrow("Pricing is unavailable");
  });
});
