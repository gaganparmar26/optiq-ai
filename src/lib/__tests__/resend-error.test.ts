import { describe, expect, it } from "vitest";
import { buildResendRejectionMessage } from "../resend-error";

describe("Resend rejection diagnostics", () => {
  it("explains the test-sender restriction and required verified-domain setup", () => {
    const message = buildResendRejectionMessage(
      403,
      "validation_error",
      "Only send emails to your own email address (gaganparmar@gmail.com). To send emails to other recipients, please verify a domain at resend.com/domains, and change the from address to an email using this domain."
    );

    expect(message).toContain("still in test mode");
    expect(message).toContain("https://resend.com/domains");
    expect(message).toContain("EMAIL_FROM");
    expect(message).not.toContain("gaganparmar@gmail.com");
    expect(message).toContain("cannot be bypassed in application code");
  });

  it("preserves ordinary provider error text without deleting letters", () => {
    const message = buildResendRejectionMessage(
      422,
      "validation_error",
      "Invalid from address. Please verify your sending domain and try again."
    );

    expect(message).toContain("Invalid from address.");
    expect(message).toContain("Please verify your sending domain and try again.");
    expect(message).toContain("Resend rejected the email (HTTP 422, validation_error).");
  });

  it("masks recipient addresses and removes line breaks from generic errors", () => {
    const message = buildResendRejectionMessage(
      403,
      "validation_error",
      "Recipient gagan@example.com is not allowed.\nCheck the sending permission."
    );

    expect(message).toContain("[recipient address]");
    expect(message).toContain("Check the sending permission.");
    expect(message).not.toContain("gagan@example.com");
    expect(message).not.toContain("\n");
  });
});
