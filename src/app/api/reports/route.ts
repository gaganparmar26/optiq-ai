import { NextResponse } from "next/server";
import { createReportRequestSchema } from "@/lib/report-schema";
import { buildPublicReportPayload } from "@/lib/report-payload";
import {
  checkPersistentRateLimit,
  hashRequestIp,
  isServerSecurityConfigured,
} from "@/lib/server-security";
import { supabaseAdminRpc } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getApplicationBaseUrl(request: Request): string {
  const configured = process.env.APP_BASE_URL?.trim();

  if (configured) {
    const parsed = new URL(configured);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw new Error("APP_BASE_URL must use HTTP or HTTPS.");
    }
    return parsed.origin;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("APP_BASE_URL is required in production.");
  }

  return new URL(request.url).origin;
}

async function sendReportEmail(
  email: string,
  reportUrl: string,
  intent: "report" | "meterline_call" | "price_alert"
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  if (!apiKey || !from) return false;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject:
        intent === "price_alert"
          ? "Your Optiq AI price update request"
          : intent === "meterline_call"
            ? "Your Optiq AI capacity review request"
            : "Your Optiq AI cost report",
      text:
        (intent === "price_alert"
          ? "Your request for price drop updates has been saved with your workload report. Automatic price monitoring is not active yet."
          : intent === "meterline_call"
            ? "Your request for a Meterline capacity conversation has been saved with your workload report. This is not a confirmed meeting."
            : "Your Optiq AI report is ready.") +
        "\n\nOpen your report: " +
        reportUrl +
        "\n\nThe public report shows workload and cost information only. Your email and company details are stored privately.",
      html:
        (intent === "price_alert"
          ? "<p>Your request for price drop updates has been saved. Automatic price monitoring is not active yet.</p>"
          : intent === "meterline_call"
            ? "<p>Your request for a Meterline capacity conversation has been saved. This is not a confirmed meeting.</p>"
            : "<p>Your Optiq AI report is ready.</p>") +
        '<p><a href="' + reportUrl + '">View your cost report</a></p>' +
        "<p>Your email and company details are stored privately and are not included in the public report.</p>",
    }),
    signal: AbortSignal.timeout(12_000),
    cache: "no-store",
  });

  if (!response.ok) {
    const details = await response.text();
    console.error("Report email delivery failed:", response.status, details.slice(0, 800));
    return false;
  }

  return true;
}

export async function POST(request: Request) {
  if (!isServerSecurityConfigured()) {
    return NextResponse.json(
      { error: "Report storage is not configured. Please try again later." },
      { status: 503 }
    );
  }

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > 60_000) {
    return NextResponse.json(
      { error: "The report submission is too large." },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > 60_000) {
      return NextResponse.json(
        { error: "The report submission is too large." },
        { status: 413 }
      );
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { error: "Invalid report request." },
      { status: 400 }
    );
  }

  const parsed = createReportRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the email address and workload details, then try again." },
      { status: 422 }
    );
  }

  let ipHash: string;
  let appBaseUrl: string;

  try {
    ipHash = hashRequestIp(request);
    appBaseUrl = getApplicationBaseUrl(request);
  } catch {
    return NextResponse.json(
      { error: "Report security settings are incomplete." },
      { status: 503 }
    );
  }

  try {
    const limit = await checkPersistentRateLimit(
      ipHash,
      "lead_capture",
      5,
      60 * 60
    );

    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many report requests. Please try again in an hour." },
        { status: 429 }
      );
    }
  } catch (error) {
    console.error(
      "Lead rate limit check failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Report storage is temporarily unavailable." },
      { status: 503 }
    );
  }

  let publicPayload;
  try {
    // Recompute all costs on the server. Client submitted totals are never
    // accepted as a source of truth for a public report or a lead decision.
    publicPayload = buildPublicReportPayload(parsed.data.workloads);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "A model price is missing from the current catalog.",
      },
      { status: 422 }
    );
  }

  const savings = publicPayload.totals.monthlySavings;
  const intent = parsed.data.lead.intent;

  if (intent === "meterline_call" && savings <= 1000) {
    return NextResponse.json(
      { error: "Meterline call requests are offered for reports above $1,000 monthly savings." },
      { status: 400 }
    );
  }

  if (intent === "price_alert" && savings >= 50) {
    return NextResponse.json(
      { error: "Price drop alerts are offered for efficient workloads or estimates below $50 monthly savings." },
      { status: 400 }
    );
  }

  try {
    const publicId = await supabaseAdminRpc<string>(
      "optiq_create_report_and_lead",
      {
        p_public_payload: publicPayload,
        p_email: parsed.data.lead.email,
        p_company_name: parsed.data.lead.companyName || null,
        p_role: parsed.data.lead.role || null,
        p_monthly_spend_band: parsed.data.lead.monthlySpendBand || null,
        p_lead_intent: intent,
      }
    );

    if (typeof publicId !== "string" || !/^[0-9a-f-]{36}$/i.test(publicId)) {
      throw new Error("The database returned an invalid public report ID.");
    }

    const reportUrl = appBaseUrl + "/r/" + publicId;
    let emailSent = false;

    try {
      emailSent = await sendReportEmail(
        parsed.data.lead.email,
        reportUrl,
        intent
      );
    } catch (error) {
      console.error(
        "Report email delivery failed:",
        error instanceof Error ? error.message : "Unknown error"
      );
    }

    return NextResponse.json(
      {
        success: true,
        reportUrl,
        emailSent,
        message: emailSent
          ? "Your report has been saved and emailed."
          : "Your report has been saved. Copy the link below; email delivery is not configured or is temporarily unavailable.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Report persistence failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Your report could not be saved. Please try again later." },
      { status: 503 }
    );
  }
}
