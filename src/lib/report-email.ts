export type ReportEmailIntent = "report" | "meterline_call" | "price_alert";

export type ReportEmailContent = {
  subject: string;
  text: string;
  html: string;
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export function buildReportEmail(
  reportUrl: string,
  baseUrl: string,
  intent: ReportEmailIntent,
  year = new Date().getFullYear()
): ReportEmailContent {
  const safeReportUrl = escapeHtml(reportUrl);
  const safeBaseUrl = escapeHtml(baseUrl);
  const isPriceAlert = intent === "price_alert";
  const isCapacityRequest = intent === "meterline_call";

  const subject = isPriceAlert
    ? "Your Optiq AI report and price update request"
    : isCapacityRequest
      ? "Your Optiq AI report and capacity review request"
      : "Your AI cost report is ready | Optiq AI";

  const eyebrow = isPriceAlert
    ? "PRICE UPDATE REQUEST SAVED"
    : isCapacityRequest
      ? "CAPACITY REVIEW REQUEST SAVED"
      : "YOUR WORKLOAD REPORT";

  const heading = isPriceAlert
    ? "Your report is ready."
    : isCapacityRequest
      ? "Your report is ready."
      : "Your AI cost report is ready.";

  const introduction = isPriceAlert
    ? "Your workload report has been saved, along with your request for price update notifications."
    : isCapacityRequest
      ? "Your workload report has been saved, along with your request to discuss Meterline capacity."
      : "We have successfully saved your workload analysis. Your report is ready to review and share.";

  const intentNote = isPriceAlert
    ? "A note about price updates: automatic price monitoring is not active yet. Your request has been recorded, but this email does not mean monitoring has started."
    : isCapacityRequest
      ? "A note about the capacity request: this is a request for a conversation, not a confirmed meeting. The team has your request details."
      : "Your report link is private to the person you share it with. Avoid forwarding it to anyone who should not see the workload and cost information.";

  const text = [
    "OPTIQ AI",
    eyebrow,
    "",
    heading,
    introduction,
    "",
    "Open your report:",
    reportUrl,
    "",
    "Inside your report",
    "• Current and optimized monthly AI cost estimates",
    "• Estimated savings and optimization breakdown",
    "• Model alternatives and pricing references",
    "",
    intentNote,
    "",
    "Your email address and company details are stored privately and are not shown in the public report.",
    "",
    "Explore Optiq AI: " + baseUrl,
    "© " + year + " Optiq AI",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>${escapeHtml(heading)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f6fa;font-family:Arial,Helvetica,sans-serif;color:#202124;">
    <div style="display:none;font-size:1px;color:#f4f6fa;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
      Your Optiq AI workload analysis is saved. Open your report to review costs, savings estimates and model alternatives.
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f6fa;width:100%;margin:0;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;border-collapse:separate;">
            <tr>
              <td style="padding:5px 8px 22px;">
                <a href="${safeBaseUrl}" style="display:inline-block;color:#172b4d;text-decoration:none;font-size:19px;line-height:24px;font-weight:700;letter-spacing:1.5px;">
                  <span style="color:#1a73e8;">●</span>&nbsp; OPTIQ AI
                </a>
                <div style="padding-top:5px;color:#7b8494;font-size:11px;line-height:16px;letter-spacing:1.2px;text-transform:uppercase;">
                  Understand your AI spend.
                </div>
              </td>
            </tr>
            <tr>
              <td style="background-color:#ffffff;border:1px solid #e3e8f0;border-radius:16px;padding:38px 38px 34px;">
                <div style="display:inline-block;padding:7px 10px;background-color:#eaf2ff;border-radius:5px;color:#1757a6;font-size:10px;line-height:14px;font-weight:700;letter-spacing:1.1px;">
                  ${eyebrow}
                </div>
                <h1 style="margin:20px 0 12px;color:#172b4d;font-size:30px;line-height:38px;font-weight:700;letter-spacing:-0.6px;">
                  ${heading}
                </h1>
                <p style="margin:0;color:#5f6878;font-size:15px;line-height:25px;">
                  ${introduction}
                </p>
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 30px;">
                  <tr>
                    <td align="center" bgcolor="#1a73e8" style="border-radius:7px;">
                      <a href="${safeReportUrl}" target="_blank" style="display:inline-block;padding:14px 24px;border:1px solid #1a73e8;border-radius:7px;color:#ffffff;text-decoration:none;font-size:14px;line-height:20px;font-weight:700;">
                        View your report&nbsp; &rarr;
                      </a>
                    </td>
                  </tr>
                </table>
                <div style="margin:0 0 8px;color:#202124;font-size:14px;line-height:20px;font-weight:700;">
                  Inside your report
                </div>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #e8edf4;border-radius:9px;background-color:#fbfcfe;">
                  <tr>
                    <td style="padding:15px 16px;color:#465266;font-size:13px;line-height:22px;">
                      <div style="padding:3px 0;">&#10003;&nbsp; Current and optimized monthly AI cost estimates</div>
                      <div style="padding:3px 0;">&#10003;&nbsp; Estimated savings and optimization breakdown</div>
                      <div style="padding:3px 0;">&#10003;&nbsp; Model alternatives and pricing references</div>
                    </td>
                  </tr>
                </table>
                <div style="margin:22px 0 0;padding:14px 16px;border-left:3px solid #1a73e8;background-color:#f5f8fe;color:#5f6878;font-size:12px;line-height:20px;">
                  ${intentNote}
                </div>
                <p style="margin:22px 0 0;color:#7b8494;font-size:12px;line-height:20px;">
                  Having trouble with the button? Copy and paste this link into your browser:
                  <br>
                  <a href="${safeReportUrl}" style="color:#1a73e8;word-break:break-all;text-decoration:underline;">${safeReportUrl}</a>
                </p>
                <div style="height:1px;margin:27px 0 18px;background-color:#edf0f4;"></div>
                <p style="margin:0;color:#7b8494;font-size:11px;line-height:19px;">
                  Privacy matters. Your email address and company details are stored privately and are not shown in the public report.
                </p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:22px 15px 0;color:#8992a1;font-size:11px;line-height:19px;">
                <a href="${safeBaseUrl}" style="color:#53647c;text-decoration:none;font-weight:700;">Optiq AI</a><br>
                Smarter decisions for your AI infrastructure.<br>
                &copy; ${year} Optiq AI. All rights reserved.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}
