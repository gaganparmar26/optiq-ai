import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPublicReport, isPublicReportId } from "../public-reports";

const { sqlMock } = vi.hoisted(() => ({ sqlMock: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("../neon", () => ({
  getNeonSql: () => sqlMock,
}));

describe("Neon public report reads", () => {
  beforeEach(() => {
    sqlMock.mockReset();
  });

  it("accepts only UUID report IDs", () => {
    expect(isPublicReportId("123e4567-e89b-12d3-a456-426614174000")).toBe(true);
    expect(isPublicReportId("not-a-uuid")).toBe(false);
  });

  it("does not query Neon for an invalid report ID", async () => {
    await expect(getPublicReport("not-a-uuid")).resolves.toBeNull();
    expect(sqlMock).not.toHaveBeenCalled();
  });

  it("returns only the stored public payload", async () => {
    const payload = { schemaVersion: 1, currency: "USD" };
    sqlMock.mockResolvedValue([{ public_payload: payload }]);

    await expect(
      getPublicReport("123e4567-e89b-12d3-a456-426614174000")
    ).resolves.toEqual(payload);
    expect(sqlMock).toHaveBeenCalledTimes(1);
    expect(String(sqlMock.mock.calls[0][0])).toContain("public.optiq_reports");
  });

  it("returns null when the report does not exist", async () => {
    sqlMock.mockResolvedValue([]);
    await expect(
      getPublicReport("123e4567-e89b-12d3-a456-426614174000")
    ).resolves.toBeNull();
  });
});
