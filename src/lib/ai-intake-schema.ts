import { z } from "zod";

const taskValues = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;

const qualityValues = ["frontier", "good_enough", "cheapest"] as const;

const inferredFieldValues = [
  "provider",
  "model",
  "requests",
  "inputTokens",
  "outputTokens",
  "task",
  "quality",
  "repeatedPrefix",
  "batchShare",
] as const;

type InferredField = (typeof inferredFieldValues)[number];

function nullableTextValue(value: unknown): unknown {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  if (!trimmed || ["unknown", "not specified", "not provided", "n/a", "none"].includes(trimmed.toLowerCase())) {
    return null;
  }
  return trimmed;
}

function nullableNumberValue(value: unknown): unknown {
  if (value === undefined || value === null) return null;
  if (typeof value === "number") return value;
  if (typeof value !== "string") return value;

  const trimmed = value.trim();
  if (!trimmed || ["unknown", "not specified", "not provided", "n/a", "none", "null"].includes(trimmed.toLowerCase())) {
    return null;
  }

  const normalized = trimmed.replace(/,/g, "").replace(/%$/, "").trim();
  const match = normalized.match(/^([+-]?(?:\d+\.?\d*|\.\d+))\s*([kmb])?$/i);
  if (!match) return value;

  const multiplier = match[2]?.toLowerCase() === "k"
    ? 1_000
    : match[2]?.toLowerCase() === "m"
      ? 1_000_000
      : match[2]?.toLowerCase() === "b"
        ? 1_000_000_000
        : 1;

  return Number(match[1]) * multiplier;
}

function normalizeTask(value: unknown): unknown {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") return value;

  const token = value.toLowerCase().trim().replace(/[^a-z0-9]+/g, " ");
  if (!token || ["unknown", "not specified", "not provided", "n a", "none", "null"].includes(token)) return null;

  if (["chat", "conversation", "conversational", "chatbot", "customer support", "customer service", "support assistant"].includes(token)) return "chat";
  if (["classification", "categorization", "categorisation", "labeling", "labelling", "sentiment", "sentiment analysis", "moderation"].includes(token)) return "classification";
  if (["summarisation", "summarization", "summary", "summarize", "summarise", "text summarization"].includes(token)) return "summarisation";
  if (["code", "coding", "code generation", "code completion", "software development"].includes(token)) return "code";
  if (["rag", "retrieval augmented generation", "retrieval augmented", "retrieval"].includes(token)) return "rag";
  if (["agentic", "agent", "agents", "autonomous agent", "tool use", "tool calling"].includes(token)) return "agentic";

  return token;
}

function normalizeQuality(value: unknown): unknown {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") return value;

  const token = value.toLowerCase().trim().replace(/[^a-z0-9]+/g, " ");
  if (!token || ["unknown", "not specified", "not provided", "n a", "none", "null"].includes(token)) return null;

  if (["frontier", "premium", "best", "highest", "high quality", "maximum quality"].includes(token)) return "frontier";
  if (["good enough", "good enough quality", "balanced", "standard", "medium", "moderate"].includes(token)) return "good_enough";
  if (["cheapest", "cheap", "lowest cost", "budget", "economy", "economical"].includes(token)) return "cheapest";

  return token;
}

function normalizeInferredFields(value: unknown): unknown {
  if (value === undefined || value === null || value === "") return [];
  const items = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/[,;\n]/)
      : value;

  if (!Array.isArray(items)) return items;

  const aliases: Record<string, InferredField> = {
    provider: "provider",
    model: "model",
    requests: "requests",
    request: "requests",
    requestcount: "requests",
    inputtokens: "inputTokens",
    inputtoken: "inputTokens",
    outputtokens: "outputTokens",
    outputtoken: "outputTokens",
    task: "task",
    quality: "quality",
    repeatedprefix: "repeatedPrefix",
    batchshare: "batchShare",
  };

  return [...new Set(items
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.replace(/[^a-z0-9]/gi, "").toLowerCase())
    .map((item) => aliases[item])
    .filter((item): item is InferredField => Boolean(item)))];
}

function normalizeWorkload(value: unknown): unknown {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return value;

  const source = value as Record<string, unknown>;
  const pick = (...keys: string[]) => {
    for (const key of keys) {
      if (source[key] !== undefined) return source[key];
    }
    return undefined;
  };

  return {
    provider: pick("provider", "providerName"),
    model: pick("model", "modelName", "modelId"),
    requests: pick("requests", "monthlyRequests", "requestCount", "monthly_requests"),
    inputTokens: pick("inputTokens", "input_tokens", "inputTokensPerRequest", "input_tokens_per_request"),
    outputTokens: pick("outputTokens", "output_tokens", "outputTokensPerRequest", "output_tokens_per_request"),
    task: pick("task", "taskType", "task_type"),
    quality: pick("quality", "qualityTier", "quality_tier"),
    repeatedPrefix: pick("repeatedPrefix", "repeated_prefix", "repeatedPrefixPercentage", "repeated_prefix_percentage"),
    batchShare: pick("batchShare", "batch_share", "batchSharePercentage", "batch_share_percentage"),
    inferredFields: pick("inferredFields", "inferred_fields"),
  };
}

const nullableNumber = z.preprocess(nullableNumberValue, z.number().nonnegative().nullable());
const nullablePercentage = z.preprocess(nullableNumberValue, z.number().min(0).max(100).nullable());
const nullableText = z.preprocess(nullableTextValue, z.string().min(1).nullable());

export const aiExtractedWorkloadSchema = z.preprocess(
  normalizeWorkload,
  z.object({
    provider: nullableText,
    model: nullableText,
    requests: nullableNumber,
    inputTokens: nullableNumber,
    outputTokens: nullableNumber,
    task: z.preprocess(normalizeTask, z.enum(taskValues).nullable()),
    quality: z.preprocess(normalizeQuality, z.enum(qualityValues).nullable()),
    repeatedPrefix: nullablePercentage,
    batchShare: nullablePercentage,
    inferredFields: z.preprocess(
      normalizeInferredFields,
      z.array(z.enum(inferredFieldValues))
    ),
  })
);

export const aiIntakeResponseSchema = z.object({
  workloads: z.array(aiExtractedWorkloadSchema).min(1).max(20),
});

export type AIExtractedWorkload = z.infer<typeof aiExtractedWorkloadSchema>;
export type AIIntakeResponse = z.infer<typeof aiIntakeResponseSchema>;
