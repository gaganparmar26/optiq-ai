export function buildResendRejectionMessage(
  httpStatus: number,
  providerName: string | undefined,
  providerMessage: unknown
): string {
  const message =
    typeof providerMessage === "string"
      ? providerMessage
          .replace(/[\r\n\t]+/g, " ")
          .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[recipient address]")
          .replace(/[\u0000-\u001f\u007f]/g, "")
          .trim()
          .slice(0, 320)
      : "";

  const requiresDomainVerification =
    /only send emails to your own email address/i.test(message) ||
    /please verify a domain/i.test(message) ||
    /resend\.com\/domains/i.test(message);

  if (requiresDomainVerification) {
    return [
      "Resend is still in test mode and only allows sending to the account owner's registered email address.",
      "To send reports to customers, verify a sending domain at https://resend.com/domains, then set EMAIL_FROM to an address on that verified domain (for example, Optiq AI <reports@mail.yourdomain.com>) and redeploy.",
      "This restriction cannot be bypassed in application code. Do not use a personal Gmail address or onboarding@resend.dev for customer delivery.",
    ].join(" ");
  }

  const providerLabel = providerName ? ", " + providerName : "";
  const reason = message || "Resend did not include a readable error message.";
  return [
    "Resend rejected the email (HTTP " + httpStatus + providerLabel + ").",
    reason,
    "Check the Resend Logs and verify the API key and sending domain.",
  ].join(" ");
}
