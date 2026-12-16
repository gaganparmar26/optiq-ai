import { describe, expect, it } from "vitest";
import {
  buildGmailMimeMessage,
  getGmailSmtpErrorMessage,
  GmailSmtpError,
} from "../gmail-smtp";

describe("Gmail SMTP message delivery", () => {
  it("builds a multipart email for the entered recipient", () => {
    const message = buildGmailMimeMessage(
      "sender@gmail.com",
      "customer@example.com",
      {
        subject: "Your Optiq AI report is ready",
        text: "Open your report.",
        html: "<p>Open your report.</p>",
      }
    );

    expect(message).toContain("From: Optiq AI <sender@gmail.com>");
    expect(message).toContain("To: customer@example.com");
    expect(message).toContain('Content-Type: multipart/alternative; boundary="optiq-ai-');
    expect(message).toContain('Content-Type: text/plain; charset="UTF-8"');
    expect(message).toContain('Content-Type: text/html; charset="UTF-8"');
  });

  it("encodes UTF 8 subjects and both body formats safely", () => {
    const message = buildGmailMimeMessage(
      "sender@gmail.com",
      "customer@example.com",
      {
        subject: "Your report is ready",
        text: "Savings: £20",
        html: "<p>Report ready ✓</p>",
      }
    );

    expect(message).toContain(Buffer.from("Your report is ready").toString("base64"));
    expect(message).toContain(Buffer.from("Savings: £20").toString("base64"));
    expect(message).toContain(Buffer.from("<p>Report ready ✓</p>").toString("base64"));
  });

  it("rejects sender or recipient header injection", () => {
    expect(() =>
      buildGmailMimeMessage("sender@gmail.com\r\nBcc: other@example.com", "customer@example.com", {
        subject: "Report",
        text: "Report",
        html: "<p>Report</p>",
      })
    ).toThrow("valid sender and recipient");

    expect(() =>
      buildGmailMimeMessage("sender@gmail.com", "customer@example.com\nBcc: other@example.com", {
        subject: "Report",
        text: "Report",
        html: "<p>Report</p>",
      })
    ).toThrow("valid sender and recipient");
  });

  it("explains that a rejected App Password must be replaced", () => {
    const message = getGmailSmtpErrorMessage(
      new GmailSmtpError("SMTP authentication failed", 535)
    );

    expect(message).toContain("Gmail rejected the App Password");
    expect(message).toContain("Do not use your normal Gmail password.");
  });

  it("explains the extra security requirement for authentication errors", () => {
    const message = getGmailSmtpErrorMessage(
      new GmailSmtpError("SMTP authentication needs action", 534)
    );

    expect(message).toContain("2 Step Verification");
    expect(message).toContain("Google App Password");
  });

  it("handles temporary SMTP failures without exposing server responses", () => {
    const message = getGmailSmtpErrorMessage(
      new GmailSmtpError("SMTP temporary failure", 450)
    );

    expect(message).toContain("temporarily refused");
    expect(message).not.toContain("450");
  });
});
