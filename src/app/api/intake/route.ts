import { NextResponse } from "next/server";
import { aiIntakeResponseSchema } from "@/lib/ai-intake-schema";
import { hashRequestIp, isServerSecurityConfigured } from "@/lib/server-security";
import { supabaseAdminRpc } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_INPUT_LENGTH = 5000;
const MAX_OUTPUT_TOKENS = 1024;
const DAILY_LLM_SPEND_CAP_USD = 5;
const IP_RATE_LIMIT = 10;
const IP_RATE_WINDOW_SECONDS = 60;
const INPUT_PRICE_PER_MILLION = 0.30;
const OUTPUT_PRICE_PER_MILLION = 2.50;
const RESERVATION_SAFETY_FACTOR = 2;

const extractionPrompt = [
  "You extract LLM workload information from plain English.",
  "Return only valid JSON with a workloads array.",
  "Each workload must contain provider, model, requests, inputTokens, outputTokens, task, quality, repeatedPrefix, batchShare, and inferredFields.",
  "Use null for missing values. Never invent values.",
  "Allowed tasks: chat, classification, summarisation, code, rag, agentic.",
  "Allowed quality values: frontier, good_enough, cheapest.",
  "Percentages must be between 0 and 100.",
  "Include inferred fields in inferredFields.",
  "Do not calculate costs or recommend models.",
  "Create one workload for each distinct model and task. Return between 1 and 20 workloads."
].join("\n");

type Reservation = {
  allowed: boolean;
  reason?: string;
  request_id?: string;
};

type Usage = {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
};

function reserveAmount(prompt: string): number {
  const inputTokenUpperBound = Buffer.byteLength(prompt, "utf8");
  const upperBoundUsd =
    (inputTokenUpperBound * INPUT_PRICE_PER_MILLION +
      MAX_OUTPUT_TOKENS * OUTPUT_PRICE_PER_MILLION) /
    1_000_000;

  return Math.ceil(upperBoundUsd * RESERVATION_SAFETY_FACTOR * 100_000_000) /
    100_000_000;
}

function actualUsageUsd(usage?: Usage): number | null {
  if (
    usage?.promptTokenCount === undefined ||
    usage.candidatesTokenCount === undefined ||
    !Number.isFinite(usage.promptTokenCount) ||
    !Number.isFinite(usage.candidatesTokenCount)
  ) {
    return null;
  }

  return (
    usage.promptTokenCount * INPUT_PRICE_PER_MILLION +
    usage.candidatesTokenCount * OUTPUT_PRICE_PER_MILLION
  ) / 1_000_000;
}

async function settle(requestId: string, actualUsd: number | null) {
  try {
    const result = await supabaseAdminRpc<{ settled: boolean; reason?: string }>(
      "optiq_settle_ai_intake",
      { p_request_id: requestId, p_actual_usd: actualUsd }
    );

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
    return NextResponse.json(
      { error: "AI intake is disabled until its database spend guard is configured. Manual entry is available." },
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
    reservation = await supabaseAdminRpc<Reservation>("optiq_reserve_ai_intake", {
      p_ip_hash: ipHash,
      p_reserved_usd: reserveAmount(prompt),
      p_daily_cap_usd: DAILY_LLM_SPEND_CAP_USD,
      p_ip_limit: IP_RATE_LIMIT,
      p_window_seconds: IP_RATE_WINDOW_SECONDS
    });
  } catch (error) {
    console.error(
      "AI budget reservation failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "AI intake is unavailable because the spend guard could not be checked. Use the manual form." },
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
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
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
            maxOutputTokens: MAX_OUTPUT_TOKENS
          }
        }),
        signal: AbortSignal.timeout(60_000),
        cache: "no-store"
      }
    );

    const result = await response.json().catch(() => ({}));
    actualUsd = actualUsageUsd(result.usageMetadata as Usage | undefined);

    if (!response.ok) {
      console.error("Gemini API error:", response.status, JSON.stringify(result).slice(0, 1200));
      await settle(reservationId, actualUsd);
      return NextResponse.json(
        { error: "AI intake is temporarily unavailable. Please use the manual form." },
        { status: 502 }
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
