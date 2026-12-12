import { beforeEach, describe, expect, it, vi } from "vitest";
import { createReportAndLead } from "../report-storage";
import type { PublicReportPayload } from "../report-payload";
import type { LeadCaptureInput } from "../report-schema";

const { sqlMock } = vi.hoisted(() => ({ sqlMock: vi.fn() }));

vi.mock("server-only", () => ({}));

vi.mock("../neon", () => ({
  getNeonSql: () => sqlMock,
}));

const report = {
  schemaVersion: 1,
  createdAt: "2026-12-13T00:00:00.000Z",
  currency: "USD",
  totals: {
    currentMonthlyCost: 100,
    optimizedMonthlyCost: 80,
    monthlySavings: 20,
    annualSavings: 240,
  },
  savingsBreakdown: {
    modelDowngrade: 20,
    promptCaching: 0,
    batchProcessing: 0,
    modelRouting: 0,
    committedCapacity: 0,
  },
  assumptions: {
    routingEasyRequestSharePct: 20,
    committedCapacityDiscountPct: 20,
    cacheWriteFrequencyPct: 10,
    pricesCheckedOn: "2026-12-01",
  },
  lines: [],
} as PublicReportPayload;

const lead: LeadCaptureInput = {
  email: "owner@example.com",
  companyName: "Example Co",
  role: "Founder",
  monthlySpendBand: "250_1000",
  intent: "report",
};

describe("Neon report persistence", () => {
  beforeEach(() => {
    sqlMock.mockReset();
  });

  it("saves public report and private lead fields through one database function", async () => {
    sqlMock.mockResolvedValue([{ public_id: "123e4567-e89b-12d3-a456-426614174000" }]);

    const id = await createReportAndLead(report, lead);

    expect(id).toBe("123e4567-e89b-12d3-a456-426614174000");
    expect(sqlMock).toHaveBeenCalledTimes(1);
    const [query, ...values] = sqlMock.mock.calls[0];
    expect(String(query)).toContain("optiq_create_report_and_lead");
    expect(values).toContain(JSON.stringify(report));
    expect(values).toContain(lead.email);
    expect(values).toContain(lead.companyName);
    expect(values).toContain(lead.role);
    expect(values).toContain(lead.monthlySpendBand);
    expect(values).toContain(lead.intent);
  });

  it("fails closed if Neon does not return a public report ID", async () => {
    sqlMock.mockResolvedValue([]);
    await expect(createReportAndLead(report, lead)).rejects.toThrow(
      "Neon did not return a public report ID."
    );
  });
});
