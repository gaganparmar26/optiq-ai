import { z } from "zod";

const nullableNumber = z.number().nonnegative().nullable();
const nullablePercentage = z.number().min(0).max(100).nullable();

export const aiExtractedWorkloadSchema = z.object({
  provider: z.string().min(1).nullable(),
  model: z.string().min(1).nullable(),
  requests: nullableNumber,
  inputTokens: nullableNumber,
  outputTokens: nullableNumber,
  task: z.enum([
    "chat",
    "classification",
    "summarisation",
    "code",
    "rag",
    "agentic",
  ]).nullable(),
  quality: z.enum([
    "frontier",
    "good_enough",
    "cheapest",
  ]).nullable(),
  repeatedPrefix: nullablePercentage,
  batchShare: nullablePercentage,
  inferredFields: z.array(z.enum([
    "provider",
    "model",
    "requests",
    "inputTokens",
    "outputTokens",
    "task",
    "quality",
    "repeatedPrefix",
    "batchShare",
  ])),
});

export const aiIntakeResponseSchema = z.object({
  workloads: z.array(aiExtractedWorkloadSchema).min(1).max(20),
});

export type AIExtractedWorkload = z.infer<
  typeof aiExtractedWorkloadSchema
>;

export type AIIntakeResponse = z.infer<
  typeof aiIntakeResponseSchema
>;
