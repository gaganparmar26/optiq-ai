import "server-only";

import { getNeonSql } from "./neon";
import type { PublicReportPayload } from "./report-payload";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isPublicReportId(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export async function getPublicReport(
  publicId: string
): Promise<PublicReportPayload | null> {
  if (!isPublicReportId(publicId)) return null;

  const sql = getNeonSql();
  const rows = (await sql`
    select public_payload
      from public.optiq_reports
     where public_id = ${publicId}::uuid
     limit 1
  `) as Array<{ public_payload: PublicReportPayload }>;

  return rows[0]?.public_payload ?? null;
}

export function getAppBaseUrl(): string {
  const configured = process.env.APP_BASE_URL?.trim();

  if (!configured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("APP_BASE_URL is required in production.");
    }
    return "http://localhost:3000";
  }

  const url = new URL(configured);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("APP_BASE_URL must use HTTP or HTTPS.");
  }
  if (process.env.NODE_ENV === "production" && url.protocol !== "https:") {
    throw new Error("APP_BASE_URL must use HTTPS in production.");
  }

  return url.origin;
}

export function formatUsd(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}
