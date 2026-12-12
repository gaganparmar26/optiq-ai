import { z } from "zod";

const safeCount = z.number().finite().nonnegative().max(1_000_000_000_000);
const safeTokenCount = z.number().finite().nonnegative().max(2_000_000);

export const workloadSchema = z.object({
  provider: z.enum([
    "OpenAI",
    "Anthropic",
    "Google",
    "Google Gemini",
    "Mistral",
    "DeepSeek",
    "Groq",
    "Together AI",
  ]),
  model: z.string().trim().min(1).max(160),
  requests: safeCount,
  inputTokens: safeTokenCount,
  outputTokens: safeTokenCount,
  task: z.enum([
    "chat",
    "classification",
    "summarisation",
    "code",
    "rag",
    "agentic",
  ]),
  quality: z.enum(["frontier", "good_enough", "cheapest"]),
  repeatedPrefix: z.number().finite().min(0).max(100),
  batchShare: z.number().finite().min(0).max(100),
}).strict();

export const workloadIntakeSchema = z.object({
  workloads: z.array(workloadSchema).min(1).max(20),
}).strict();

export type ValidatedWorkload = z.infer<typeof workloadSchema>;
export type ValidatedWorkloadIntake = z.infer<typeof workloadIntakeSchema>;
