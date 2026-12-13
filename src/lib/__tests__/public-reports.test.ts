import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAppBaseUrl, getPublicReport, isPublicReportId } from "../public-reports";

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

describe("Public report origin", () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalBaseUrl = process.env.APP_BASE_URL;

  afterEach(() => {
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;

    if (originalBaseUrl === undefined) delete process.env.APP_BASE_URL;
    else process.env.APP_BASE_URL = originalBaseUrl;
  });

  it("rejects insecure report origins in production", () => {
    process.env.NODE_ENV = "production";
    process.env.APP_BASE_URL = "http://optiq-ai-platform.vercel.app";

    expect(() => getAppBaseUrl()).toThrow("APP_BASE_URL must use HTTPS in production.");
  });

  it("normalizes a secure production report origin", () => {
    process.env.NODE_ENV = "production";
    process.env.APP_BASE_URL = "https://optiq-ai-platform.vercel.app/reports/";

    expect(getAppBaseUrl()).toBe("https://optiq-ai-platform.vercel.app");
  });
});
