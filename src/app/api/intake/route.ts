
import { NextResponse } from "next/server";
import { aiIntakeResponseSchema } from "@/lib/ai-intake-schema";

const requestLog = new Map<string, number[]>();

const MAX_INPUT_LENGTH = 5000;
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;

const extractionPrompt = `
You extract LLM workload information from plain English.

Return ONLY valid JSON matching this structure:
{
  "workloads": [{
    "provider": "string or null",
    "model": "string or null",
    "requests": "number or null",
    "inputTokens": "number or null",
    "outputTokens": "number or null",
    "task": "chat | classification | summarisation | code | rag | agentic | null",
    "quality": "frontier | good_enough | cheapest | null",
    "repeatedPrefix": "number from 0 to 100 or null",
    "batchShare": "number from 0 to 100 or null",
    "inferredFields": ["field names inferred rather than explicitly stated"]
  }]
}

Rules:
- Never invent missing values. Use null when unknown.
- Convert monthly volume and token quantities into numbers.
- Map equivalent task descriptions to the closest allowed task.
- Map quality descriptions to the closest allowed quality.
- Percentages must be between 0 and 100.
- Include every inferred field in inferredFields.
- Do not calculate costs or recommend models.
- Create one workload for each distinct workload described.
- Return between 1 and 20 workloads.
`;

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return NextResponse.json(
      { error: "AI intake is not configured. Please use the manual form." },
      { status: 503 }
    );
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() || "unknown";

  const now = Date.now();

  const recentRequests = (requestLog.get(ip) || []).filter(
    (time) => now - time < RATE_WINDOW_MS
  );

  if (recentRequests.length >= RATE_LIMIT) {
    return NextResponse.json(
      {
        error:
          "Too many requests. Please wait one minute or use the manual form.",
      },
      { status: 429 }
    );
  }

  recentRequests.push(now);
  requestLog.set(ip, recentRequests);

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request. Please use the manual form." },
      { status: 400 }
    );
  }

  const description =
    typeof body === "object" &&
    body !== null &&
    "description" in body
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

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `${extractionPrompt}

Workload description:
${description.trim()}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
            maxOutputTokens: 1024,
          },
        }),
        signal: AbortSignal.timeout(60_000),
      }
    );

    if (!response.ok) {
      const errorDetails = await response.text();

      console.error(
        "Gemini API error:",
        response.status,
        errorDetails
      );

      return NextResponse.json(
        {
          error:
            "AI intake is temporarily unavailable. Please use the manual form.",
        },
        { status: 502 }
      );
    }

    const result = await response.json();

    const generatedText = result.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("");

    if (!generatedText) {
      console.error(
        "Gemini returned no generated text:",
        JSON.stringify(result)
      );

      return NextResponse.json(
        {
          error:
            "AI returned an empty response. Please use the manual form.",
        },
        { status: 502 }
      );
    }

    let parsedOutput: unknown;

    try {
      parsedOutput = JSON.parse(generatedText);
    } catch {
      console.error("Gemini returned invalid JSON:", generatedText);

      return NextResponse.json(
        {
          error:
            "AI returned invalid JSON. Please use the manual form.",
        },
        { status: 502 }
      );
    }

    const validated = aiIntakeResponseSchema.safeParse(parsedOutput);

    if (!validated.success) {
      console.error(
        "AI response validation failed:",
        validated.error.flatten()
      );

      return NextResponse.json(
        {
          error:
            "AI response did not pass validation. Please use the manual form.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      ...validated.data,
    });
  } catch (error) {
    console.error(
      "Gemini intake failed:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return NextResponse.json(
      {
        error:
          "AI intake timed out or failed. Please use the manual form.",
      },
      { status: 502 }
    );
  }
}
