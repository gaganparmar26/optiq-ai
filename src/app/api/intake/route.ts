import { NextResponse } from "next/server";
import { aiIntakeResponseSchema } from "@/lib/ai-intake-schema";
import { hashRequestIp, isServerSecurityConfigured } from "@/lib/server-security";
import { getNeonSql } from "@/lib/neon";
import {
  calculateGeminiUsageUsd,
  calculateIntakeReservationUsd,
  GEMINI_INTAKE_MODEL,
  GEMINI_MAX_OUTPUT_TOKENS,
} from "@/lib/intake-budget";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_INPUT_LENGTH = 5000;
const DAILY_LLM_SPEND_CAP_USD = 5;
const IP_RATE_LIMIT = 10;
const IP_RATE_WINDOW_SECONDS = 60;
const extractionPrompt = [
  "You convert a plain English description into editable AI workload form data.",
  "Return ONLY valid JSON. Do not use Markdown or code fences.",
  "The top level must be an object with a workloads array containing 1 to 20 objects.",
  "Every workload object MUST include exactly these keys: provider, model, requests, inputTokens, outputTokens, task, quality, repeatedPrefix, batchShare, inferredFields.",
  "provider and model must be strings, or null when the user did not identify them. Do not guess a specific model version.",
  "requests is monthly request count. inputTokens and outputTokens are average tokens per request. These must be non-negative numbers, or null when unknown. Convert values such as 10k into 10000.",
  "task must be exactly one of: chat, classification, summarisation, code, rag, agentic, or null.",
  "Map conversational assistants and customer support chat to chat; categorisation, sentiment analysis and moderation to classification; summarization to summarisation; software or code generation to code; retrieval augmented generation to rag; autonomous agents or tool use to agentic.",
  "quality must be exactly one of: frontier, good_enough, cheapest, or null. Map premium or highest quality to frontier, balanced or standard quality to good_enough, and budget or lowest cost to cheapest.",
  "repeatedPrefix and batchShare are percentages from 0 to 100, or null when unknown. Never use fractions for percentages.",
  "inferredFields must always be an array containing only field names inferred by you from this exact list: provider, model, requests, inputTokens, outputTokens, task, quality, repeatedPrefix, batchShare. Use an empty array if none are inferred.",
  "Never invent missing numeric values. Use null when unknown. Never infer a model version or provider that is not supported by the description.",
  "Do not calculate costs, savings, or recommend models.",
  "Create one workload for each distinct provider, model, and task combination described."
].join("\n");

function geminiFailureMessage(status: number): string {
  if (status === 400) return "Gemini rejected the request. Check the workload description and the Google API project settings.";
  if (status === 401) return "Gemini rejected the API key. Check GEMINI_API_KEY in the production environment.";
  if (status === 403) return "Gemini access is denied for this Google project. Check that the Gemini API is enabled and the key has access.";
  if (status === 404) return "The configured Gemini model is unavailable to this API key or project. Check model access in Google AI Studio.";
  if (status === 429) return "Gemini quota or rate limit reached. Check the Google AI Studio rate limits and try again later.";
  if (status === 503 || status === 500 || status === 502 || status === 504) return "Gemini is temporarily unavailable. Please retry shortly or use the manual form.";
  return "Gemini could not process this request. Check the server logs using the request timestamp, or use the manual form.";
}

type Reservation = {
  allowed: boolean;
  reason?: string;
  request_id?: string;
};

async function settle(requestId: string, actualUsd: number | null) {
  try {
    const sql = getNeonSql();
    const rows = (await sql`
      select public.optiq_settle_ai_intake(
        ${requestId}::uuid,
        ${actualUsd}::numeric
      ) as result
    `) as Array<{ result: { settled: boolean; reason?: string } }>;
    const result = rows[0]?.result;

    if (!result.settled) {
      console.error("Gemini budget settlement was not completed:", result.reason);
    }
  } catch (error) {
    // A failed settlement leaves the reservation in place. That blocks
    // further spending rather than releasing uncertain provider usage.
    console.error(
      "Gemini budget settlement failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
  }
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return NextResponse.json(
      { error: "AI intake is not configured. Please use the manual form." },
      { status: 503 }
    );
  }

  if (!isServerSecurityConfigured()) {
    const missing: string[] = [];
    if (!process.env.DATABASE_URL?.trim()) missing.push("DATABASE_URL");
    if ((process.env.RATE_LIMIT_HASH_SECRET?.trim().length ?? 0) < 32) {
      missing.push("RATE_LIMIT_HASH_SECRET (at least 32 characters)");
    }
    return NextResponse.json(
      {
        error: "AI intake cannot start. Configure: " + missing.join(", ") + ". Manual entry remains available.",
      },
      { status: 503 }
    );
  }

  if (Number(request.headers.get("content-length") || 0) > 12_000) {
    return NextResponse.json(
      { error: "Request is too large. Use a description under 5,000 characters." },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > 12_000) {
      return NextResponse.json(
        { error: "Request is too large. Use a description under 5,000 characters." },
        { status: 413 }
      );
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { error: "Invalid request. Please use the manual form." },
      { status: 400 }
    );
  }

  const description =
    typeof body === "object" && body !== null && "description" in body
      ? (body as { description?: unknown }).description
      : null;

  if (
    typeof description !== "string" ||
    description.trim().length === 0 ||
    description.length > MAX_INPUT_LENGTH
  ) {
    return NextResponse.json(
      { error: "Enter a description of up to 5,000 characters." },
      { status: 400 }
    );
  }

  const prompt = extractionPrompt + "\n\nWorkload description:\n" + description.trim();
  let ipHash: string;

  try {
    ipHash = hashRequestIp(request);
  } catch {
    return NextResponse.json(
      { error: "AI intake security settings are incomplete. Use the manual form." },
      { status: 503 }
    );
  }

  let reservation: Reservation;
  try {
    const sql = getNeonSql();
    const rows = (await sql`
      select public.optiq_reserve_ai_intake(
        ${ipHash}::text,
        ${calculateIntakeReservationUsd(prompt)}::numeric,
        ${DAILY_LLM_SPEND_CAP_USD}::numeric,
        ${IP_RATE_LIMIT}::integer,
        ${IP_RATE_WINDOW_SECONDS}::integer
      ) as result
    `) as Array<{ result: Reservation }>;
    reservation = rows[0]?.result as Reservation;
  } catch (error) {
    const pgCode =
      typeof error === "object" && error !== null && "code" in error &&
      typeof (error as { code?: unknown }).code === "string"
        ? (error as { code: string }).code
        : undefined;
    const reason =
      pgCode === "25006" ? "read_only_database" :
      pgCode === "42501" ? "database_permission_denied" :
      pgCode === "28P01" ? "database_authentication_failed" :
      pgCode === "3D000" ? "database_not_found" :
      pgCode === "42883" ? "spend_guard_function_missing" :
      pgCode === "42P01" ? "spend_guard_table_missing" :
      "database_connection_or_query_failed";

    console.error("AI budget reservation failed:", {
      reason,
      postgresCode: pgCode ?? "unavailable",
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    const errorMessage =
      reason === "read_only_database"
        ? "The production database connection is read only. Set DATABASE_URL to the Neon read write endpoint."
        : reason === "database_permission_denied"
          ? "The production database role cannot write to the AI spend guard tables. Check the Neon DATABASE_URL role permissions."
          : reason === "database_authentication_failed"
            ? "Neon database authentication failed. Refresh DATABASE_URL in the Vercel Production environment."
            : reason === "database_not_found"
              ? "DATABASE_URL points to a database that does not exist. Check the Neon production database name."
              : reason === "spend_guard_function_missing" || reason === "spend_guard_table_missing"
                ? "The Neon production schema is incomplete. Apply the current neon/schema.sql to the production database."
                : "AI intake cannot reach the Neon spend guard. Check the Vercel Production DATABASE_URL and Neon connection settings.";
    return NextResponse.json(
      { error: errorMessage, code: reason },
      { status: 503 }
    );
  }

  if (!reservation.allowed || !reservation.request_id) {
    const message = reservation.reason === "daily_budget_exceeded"
      ? "The shared AI intake budget has reached its $5 daily limit. Manual entry remains available."
      : reservation.reason === "rate_limited"
        ? "Too many AI intake requests. Wait one minute or use the manual form."
        : "AI intake could not reserve budget. Use the manual form.";

    return NextResponse.json({ error: message }, { status: 429 });
  }

  const reservationId = reservation.request_id;
  let actualUsd: number | null = null;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_INTAKE_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
            maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS
          }
        }),
        signal: AbortSignal.timeout(60_000),
        cache: "no-store"
      }
    );

    const result = await response.json().catch(() => ({}));
    actualUsd = calculateGeminiUsageUsd(result.usageMetadata);

    if (!response.ok) {
      // Log provider diagnostics only. Never log the submitted workload prompt or raw payload.
      const providerError =
        typeof result === "object" && result !== null && "error" in result
          ? (result as { error?: { code?: number; status?: string } }).error
          : undefined;
      const requestId =
        response.headers.get("x-goog-request-id") ||
        response.headers.get("x-request-id");
      console.error("Gemini API request rejected:", {
        httpStatus: response.status,
        providerCode: providerError?.code,
        providerStatus: providerError?.status,
        requestId,
      });
      await settle(reservationId, actualUsd);
      return NextResponse.json(
        { error: geminiFailureMessage(response.status) },
        { status: response.status === 429 ? 429 : 502 }
      );
    }

    const generatedText = result.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("");

    if (!generatedText) {
      await settle(reservationId, actualUsd);
      return NextResponse.json(
        { error: "AI returned an empty response. Please use the manual form." },
        { status: 502 }
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(generatedText);
    } catch {
      await settle(reservationId, actualUsd);
      return NextResponse.json(
        { error: "AI returned invalid JSON. Please use the manual form." },
        { status: 502 }
      );
    }

    const validated = aiIntakeResponseSchema.safeParse(parsed);
    if (!validated.success) {
      console.error("AI response validation failed:", validated.error.flatten());
      await settle(reservationId, actualUsd);
      return NextResponse.json(
        { error: "AI response did not pass validation. Please use the manual form." },
        { status: 422 }
      );
    }

    await settle(reservationId, actualUsd);
    return NextResponse.json({ success: true, ...validated.data });
  } catch (error) {
    // If Gemini did not return usage metadata, the database charges the full
    // reservation rather than assuming that a timed out request was free.
    await settle(reservationId, actualUsd);
    console.error(
      "Gemini intake failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "AI intake timed out or failed. Please use the manual form." },
      { status: 502 }
    );
  }
}
