import { z } from "zod";

export const workloadSchema = z.object({
  provider: z.string().min(1),
  model: z.string().min(1),
  requests: z.number().nonnegative(),
  inputTokens: z.number().nonnegative(),
  outputTokens: z.number().nonnegative(),
  task: z.enum([
    "chat",
    "classification",
    "summarisation",
    "code",
    "rag",
    "agentic",
  ]),
  quality: z.enum(["frontier", "good_enough", "cheapest"]),
  repeatedPrefix: z.number().min(0).max(100),
  batchShare: z.number().min(0).max(100),
});

export const workloadIntakeSchema = z.object({
  workloads: z.array(workloadSchema).min(1).max(20),
});

export type ValidatedWorkload = z.infer<typeof workloadSchema>;
export type ValidatedWorkloadIntake = z.infer<typeof workloadIntakeSchema>;
