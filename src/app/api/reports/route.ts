import { NextResponse } from "next/server";
import { createReportRequestSchema } from "@/lib/report-schema";
import { buildPublicReportPayload } from "@/lib/report-payload";
import {
  checkPersistentRateLimit,
  hashRequestIp,
  isServerSecurityConfigured,
} from "@/lib/server-security";
import { createReportAndLead } from "@/lib/report-storage";
import { buildReportEmail } from "@/lib/report-email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getApplicationBaseUrl(request: Request): string {
  const configured = process.env.APP_BASE_URL?.trim();

  if (configured) {
    const parsed = new URL(configured);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw new Error("APP_BASE_URL must use HTTP or HTTPS.");
    }
    if (process.env.NODE_ENV === "production" && parsed.protocol !== "https:") {
      throw new Error("APP_BASE_URL must use HTTPS in production.");
    }
    return parsed.origin;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("APP_BASE_URL is required in production.");
  }

  return new URL(request.url).origin;
}

type EmailStatus = "accepted" | "not_configured" | "rejected" | "unavailable";

type EmailResult = {
  status: EmailStatus;
  message: string;
};

function safeProviderMessage(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const sanitized = value
    .replace(/[\\r\\n\\t]+/g, " ")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/gi, "[email address]")
    .replace(/[\\u0000-\\u001f\\u007f]/g, "")
    .trim()
    .slice(0, 320);
  return sanitized || undefined;
}

async function sendReportEmail(
  email: string,
  reportUrl: string,
  intent: "report" | "meterline_call" | "price_alert"
): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  if (!apiKey || !from) {
    return {
      status: "not_configured",
      message: "Report saved, but email is not configured. Add RESEND_API_KEY and EMAIL_FROM to the Vercel Production environment, then redeploy.",
    };
  }

  const appBaseUrl = new URL(reportUrl).origin;
  const emailContent = buildReportEmail(reportUrl, appBaseUrl, intent);

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: emailContent.subject,
      text: emailContent.text,
      html: emailContent.html,
    }),
    signal: AbortSignal.timeout(12_000),
    cache: "no-store",
  });

  const providerResult = await response.json().catch(() => ({})) as {
    id?: unknown;
    name?: unknown;
    statusCode?: unknown;
    message?: unknown;
    error?: unknown;
  };

  if (!response.ok) {
    // Preserve the actionable provider reason while masking any recipient email
    // address that Resend may echo in its validation message.
    const providerMessage =
      safeProviderMessage(providerResult.message) ||
      safeProviderMessage(providerResult.error);
    const providerName =
      typeof providerResult.name === "string" ? providerResult.name : undefined;
    const providerStatusCode =
      typeof providerResult.statusCode === "number"
        ? providerResult.statusCode
        : response.status;

    console.error("Resend rejected report email:", {
      httpStatus: response.status,
      providerName,
      providerStatusCode,
      providerMessage,
    });
    return {
      status: "rejected",
      message: [
        `Resend rejected the email (HTTP ${response.status}${providerName ? ", " + providerName : ""}).`,
        providerMessage || "Resend did not include a readable error message.",
        "Check the sender domain and API key in the Resend dashboard.",
      ].join(" "),
    };
  }

  console.info("Resend accepted report email:", {
    emailId: typeof providerResult.id === "string" ? providerResult.id : undefined,
  });
  return {
    status: "accepted",
    message: "Resend accepted the email for delivery. Inbox placement is not guaranteed; check the Resend Emails activity page if it does not arrive.",
  };
}

export async function POST(request: Request) {
  if (!isServerSecurityConfigured()) {
    const missing: string[] = [];
    if (!process.env.DATABASE_URL?.trim()) missing.push("DATABASE_URL");
    if ((process.env.RATE_LIMIT_HASH_SECRET?.trim().length ?? 0) < 32) {
      missing.push("RATE_LIMIT_HASH_SECRET (at least 32 characters)");
    }
    return NextResponse.json(
      { error: "Report storage cannot start. Configure: " + missing.join(", ") + "." },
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
  } catch (error) {
    const configurationError =
      error instanceof Error && error.message.includes("APP_BASE_URL")
        ? error.message
        : "Report security configuration is invalid. Check RATE_LIMIT_HASH_SECRET and APP_BASE_URL.";
    console.error("Report configuration check failed:", configurationError);
    return NextResponse.json(
      { error: configurationError },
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
    const publicId = await createReportAndLead(publicPayload, parsed.data.lead);

    if (typeof publicId !== "string" || !/^[0-9a-f-]{36}$/i.test(publicId)) {
      throw new Error("The database returned an invalid public report ID.");
    }

    const reportUrl = appBaseUrl + "/r/" + publicId;
    let emailResult: EmailResult;

    try {
      emailResult = await sendReportEmail(
        parsed.data.lead.email,
        reportUrl,
        intent
      );
    } catch (error) {
      console.error(
        "Report email request failed:",
        error instanceof Error ? error.name : "UnknownError"
      );
      emailResult = {
        status: "unavailable",
        message: "Report saved, but the email provider could not be reached. Copy the report link and retry later.",
      };
    }

    return NextResponse.json(
      {
        success: true,
        reportUrl,
        emailSent: emailResult.status === "accepted",
        emailStatus: emailResult.status,
        emailMessage: emailResult.message,
        message: "Your report has been saved.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Report persistence failed:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return NextResponse.json(
      { error: "Your report could not be saved. Please try again later." },
      { status: 503 }
    );
  }
}
