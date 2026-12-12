import { z } from "zod";
import { workloadSchema } from "./workload-schema";

export const leadIntentSchema = z.enum([
  "report",
  "meterline_call",
  "price_alert",
]);

export const leadCaptureSchema = z.object({
  email: z.string().trim().email().max(254),
  companyName: z.string().trim().max(150).optional().default(""),
  role: z.string().trim().max(80).optional().default(""),
  monthlySpendBand: z.enum([
    "under_50",
    "50_250",
    "250_1000",
    "1000_5000",
    "5000_plus",
    "not_sure",
  ]).optional().default("not_sure"),
  intent: leadIntentSchema.default("report"),
}).strict();

export const createReportRequestSchema = z.object({
  workloads: z.array(workloadSchema).min(1).max(20),
  lead: leadCaptureSchema,
}).strict();

export type LeadCaptureInput = z.infer<typeof leadCaptureSchema>;
export type CreateReportRequest = z.infer<typeof createReportRequestSchema>;
