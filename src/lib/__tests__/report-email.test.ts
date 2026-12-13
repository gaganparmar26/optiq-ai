import { describe, expect, it } from "vitest";
import { buildReportEmail } from "../report-email";

describe("report email", () => {
  const reportUrl = "https://optiq-ai-platform.vercel.app/r/123e4567-e89b-12d3-a456-426614174000";
  const baseUrl = "https://optiq-ai-platform.vercel.app";

  it("builds a professional report ready email with accessible text fallback", () => {
    const email = buildReportEmail(reportUrl, baseUrl, "report", 2026);
    expect(email.subject).toContain("Optiq AI");
    expect(email.html).toContain("Your AI cost report is ready.");
    expect(email.html).toContain("View your report");
    expect(email.html).toContain("Estimated savings and optimization breakdown");
    expect(email.text).toContain(reportUrl);
    expect(email.text).toContain("© 2026 Optiq AI");
  });

  it("clearly explains that price monitoring is not active", () => {
    const email = buildReportEmail(reportUrl, baseUrl, "price_alert", 2026);
    expect(email.subject).toContain("price update request");
    expect(email.html).toContain("automatic price monitoring is not active yet");
  });

  it("does not imply that a capacity meeting is confirmed", () => {
    const email = buildReportEmail(reportUrl, baseUrl, "meterline_call", 2026);
    expect(email.html).toContain("not a confirmed meeting");
  });

  it("escapes report and site URLs before embedding them in HTML", () => {
    const email = buildReportEmail(
      'https://example.com/r/"onmouseover="x',
      "https://example.com/?a=1&b=2",
      "report",
      2026
    );
    expect(email.html).not.toContain('href="https://example.com/r/"onmouseover="x"');
    expect(email.html).toContain("&amp;");
  });
});
