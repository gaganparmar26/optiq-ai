import { NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public readiness endpoint. It deliberately reports service status only,
 * never database hostnames, usernames, database names, credentials or SQL errors.
 */
export async function GET() {
  const environment = {
    databaseConfigured: Boolean(process.env.DATABASE_URL?.trim()),
    rateLimitSecretConfigured:
      (process.env.RATE_LIMIT_HASH_SECRET?.trim().length ?? 0) >= 32,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    resendApiKeyConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
    emailFromConfigured: Boolean(process.env.EMAIL_FROM?.trim()),
    appBaseUrlConfigured: Boolean(process.env.APP_BASE_URL?.trim()),
    appBaseUrlValid: (() => {
      try {
        const value = process.env.APP_BASE_URL?.trim();
        if (!value) return false;
        const url = new URL(value);
        return (
          (url.protocol === "https:" ||
            (process.env.NODE_ENV !== "production" && url.protocol === "http:")) &&
          Boolean(url.host)
        );
      } catch {
        return false;
      }
    })(),
  };

  let databaseConnected = false;

  if (environment.databaseConfigured) {
    try {
      const sql = getNeonSql();
      const rows = (await sql`select 1 as connected`) as Array<{
        connected: number;
      }>;
      databaseConnected = rows[0]?.connected === 1;
    } catch (error) {
      console.error(
        "Optiq AI readiness database check failed:",
        error instanceof Error ? error.name : "UnknownError"
      );
    }
  }

  const services = {
    database: databaseConnected,
    aiIntake:
      databaseConnected &&
      environment.rateLimitSecretConfigured &&
      environment.geminiConfigured,
    reportStorage: databaseConnected && environment.rateLimitSecretConfigured,
    reportEmail:
      environment.resendApiKeyConfigured && environment.emailFromConfigured,
    reportCreation:
      databaseConnected &&
      environment.rateLimitSecretConfigured &&
      environment.appBaseUrlValid,
  };

  const ready =
    services.database &&
    services.aiIntake &&
    services.reportStorage &&
    services.reportCreation;

  return NextResponse.json(
    {
      ok: ready,
      services,
      configuration: {
        databaseUrlConfigured: environment.databaseConfigured,
        rateLimitSecretConfigured: environment.rateLimitSecretConfigured,
        geminiApiKeyConfigured: environment.geminiConfigured,
        resendApiKeyConfigured: environment.resendApiKeyConfigured,
        emailFromConfigured: environment.emailFromConfigured,
        appBaseUrlConfigured: environment.appBaseUrlConfigured,
        appBaseUrlValid: environment.appBaseUrlValid,
      },
    },
    { status: ready ? 200 : 503 }
  );
}
