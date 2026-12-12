import "server-only";

import { getNeonSql } from "./neon";
import type { LeadCaptureInput } from "./report-schema";
import type { PublicReportPayload } from "./report-payload";

/**
 * Stores public report data and private lead details through the Neon
 * transaction function. The SQL function inserts both records atomically.
 */
export async function createReportAndLead(
  publicPayload: PublicReportPayload,
  lead: LeadCaptureInput
): Promise<string> {
  const sql = getNeonSql();
  const rows = (await sql`
    select public.optiq_create_report_and_lead(
      ${JSON.stringify(publicPayload)}::jsonb,
      ${lead.email}::text,
      ${lead.companyName || null}::text,
      ${lead.role || null}::text,
      ${lead.monthlySpendBand || null}::text,
      ${lead.intent}::text
    ) as public_id
  `) as Array<{ public_id: string }>;

  const publicId = rows[0]?.public_id;
  if (!publicId) {
    throw new Error("Neon did not return a public report ID.");
  }

  return publicId;
}
