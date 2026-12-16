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
    gmailUserConfigured: Boolean(process.env.GMAIL_USER?.trim()),
    gmailAppPasswordConfigured: Boolean(process.env.GMAIL_APP_PASSWORD?.trim()),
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
  let databaseReadOnly = false;
  let databaseWriteReady = false;
  const databaseFunctions = {
    reserveAiIntake: false,
    settleAiIntake: false,
    checkIpRateLimit: false,
    createReportAndLead: false,
  };

  if (environment.databaseConfigured) {
    try {
      const sql = getNeonSql();
      const connectionRows = (await sql`
        select
          1 as connected,
          pg_is_in_recovery() as read_only,
          (
            has_table_privilege(current_user, 'public.optiq_daily_llm_budget', 'INSERT')
            and has_table_privilege(current_user, 'public.optiq_daily_llm_budget', 'SELECT')
            and has_table_privilege(current_user, 'public.optiq_daily_llm_budget', 'UPDATE')
            and has_table_privilege(current_user, 'public.optiq_llm_intake_requests', 'INSERT')
            and has_table_privilege(current_user, 'public.optiq_llm_intake_requests', 'SELECT')
            and has_table_privilege(current_user, 'public.optiq_llm_intake_requests', 'UPDATE')
          ) as spend_tables_writable
      `) as Array<{
        connected: number;
        read_only: boolean;
        spend_tables_writable: boolean;
      }>;
      databaseConnected = connectionRows[0]?.connected === 1;
      databaseReadOnly = connectionRows[0]?.read_only ?? false;
      databaseWriteReady =
        databaseConnected &&
        !databaseReadOnly &&
        connectionRows[0]?.spend_tables_writable === true;

      if (databaseConnected) {
        const routines = (await sql`
          select routine_name
          from information_schema.routines
          where specific_schema = 'public'
            and routine_name in (
              'optiq_reserve_ai_intake',
              'optiq_settle_ai_intake',
              'optiq_check_ip_rate_limit',
              'optiq_create_report_and_lead'
            )
        `) as Array<{ routine_name: string }>;
        const available = new Set(routines.map((routine) => routine.routine_name));
        databaseFunctions.reserveAiIntake = available.has("optiq_reserve_ai_intake");
        databaseFunctions.settleAiIntake = available.has("optiq_settle_ai_intake");
        databaseFunctions.checkIpRateLimit = available.has("optiq_check_ip_rate_limit");
        databaseFunctions.createReportAndLead = available.has("optiq_create_report_and_lead");
        databaseWriteReady =
          databaseWriteReady &&
          databaseFunctions.reserveAiIntake &&
          databaseFunctions.settleAiIntake;
      }
    } catch (error) {
      console.error(
        "Optiq AI readiness database check failed:",
        error instanceof Error ? error.name : "UnknownError"
      );
    }
  }

  const aiDatabaseReady =
    databaseWriteReady &&
    databaseFunctions.reserveAiIntake &&
    databaseFunctions.settleAiIntake;
  const reportDatabaseReady =
    databaseFunctions.checkIpRateLimit && databaseFunctions.createReportAndLead;

  const services = {
    database: databaseConnected,
    aiIntake:
      databaseConnected &&
      aiDatabaseReady &&
      environment.rateLimitSecretConfigured &&
      environment.geminiConfigured,
    reportStorage:
      databaseConnected &&
      reportDatabaseReady &&
      environment.rateLimitSecretConfigured,
    reportEmail:
      environment.gmailUserConfigured && environment.gmailAppPasswordConfigured,
    reportCreation:
      databaseConnected &&
      reportDatabaseReady &&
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
      databaseFunctions,
      configuration: {
        databaseUrlConfigured: environment.databaseConfigured,
        databaseReadOnly,
        databaseWriteReady,
        rateLimitSecretConfigured: environment.rateLimitSecretConfigured,
        geminiApiKeyConfigured: environment.geminiConfigured,
        gmailUserConfigured: environment.gmailUserConfigured,
        gmailAppPasswordConfigured: environment.gmailAppPasswordConfigured,
        appBaseUrlConfigured: environment.appBaseUrlConfigured,
        appBaseUrlValid: environment.appBaseUrlValid,
      },
    },
    { status: ready ? 200 : 503 }
  );
}
