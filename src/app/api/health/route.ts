import { NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Safe deployment diagnostics. Never return connection strings, secrets,
 * SQL errors, database names, or caller information to the browser.
 */
export async function GET() {
  const databaseUrl = process.env.DATABASE_URL?.trim() || "";
  let connectionTarget: {
    protocol: string;
    host: string;
    database: string;
    username: string;
    pooled: boolean;
    sslMode: string | null;
  } | null = null;
  let connectionUrlParseSucceeded = false;

  if (databaseUrl) {
    try {
      const parsed = new URL(databaseUrl);
      connectionTarget = {
        protocol: parsed.protocol,
        host: parsed.hostname,
        database: decodeURIComponent(parsed.pathname.slice(1)),
        username: decodeURIComponent(parsed.username),
        pooled: parsed.hostname.includes("-pooler"),
        sslMode: parsed.searchParams.get("sslmode"),
      };
      connectionUrlParseSucceeded = true;
    } catch {
      connectionTarget = null;
    }
  }

  const environment = {
    databaseUrlConfigured: Boolean(databaseUrl),
    rateLimitSecretConfigured:
      (process.env.RATE_LIMIT_HASH_SECRET?.trim().length ?? 0) >= 32,
    geminiApiKeyConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  };

  const expectedConnection = {
    host: "ep-jolly-recipe-birwgerb-pooler.c-5.ap-southeast-1.aws.neon.tech",
    database: "neondb",
    username: "neondb_owner",
    pooled: true,
  };
  const connectionTargetCheck = {
    urlParseSucceeded: connectionUrlParseSucceeded,
    protocol: connectionTarget?.protocol ?? null,
    configuredHost: connectionTarget?.host ?? null,
    configuredDatabase: connectionTarget?.database ?? null,
    configuredUsername: connectionTarget?.username ?? null,
    hostMatches: connectionTarget?.host === expectedConnection.host,
    databaseMatches: connectionTarget?.database === expectedConnection.database,
    usernameMatches: connectionTarget?.username === expectedConnection.username,
    pooled: connectionTarget?.pooled ?? false,
    sslMode: connectionTarget?.sslMode ?? null,
  };

  if (!environment.databaseUrlConfigured) {
    return NextResponse.json(
      { ok: false, environment, connectionTargetCheck, database: { connected: false }, reason: "database_url_missing" },
      { status: 503 }
    );
  }

  try {
    const sql = getNeonSql();
    const rows = (await sql`
      select
        true as connected,
        to_regclass('public.optiq_daily_llm_budget') is not null as budget_table,
        to_regclass('public.optiq_llm_intake_requests') is not null as intake_requests_table,
        to_regprocedure('public.optiq_reserve_ai_intake(text,numeric,numeric,integer,integer)') is not null as reserve_function,
        case
          when to_regprocedure('public.optiq_reserve_ai_intake(text,numeric,numeric,integer,integer)') is not null
          then has_function_privilege(
            current_user,
            to_regprocedure('public.optiq_reserve_ai_intake(text,numeric,numeric,integer,integer)'),
            'EXECUTE'
          )
          else false
        end as can_execute_reserve,
        case when to_regclass('public.optiq_daily_llm_budget') is not null
          then has_table_privilege(current_user, to_regclass('public.optiq_daily_llm_budget'), 'SELECT')
          else false end as can_read_budget,
        case when to_regclass('public.optiq_daily_llm_budget') is not null
          then has_table_privilege(current_user, to_regclass('public.optiq_daily_llm_budget'), 'INSERT')
          else false end as can_insert_budget,
        case when to_regclass('public.optiq_daily_llm_budget') is not null
          then has_table_privilege(current_user, to_regclass('public.optiq_daily_llm_budget'), 'UPDATE')
          else false end as can_update_budget,
        case when to_regclass('public.optiq_llm_intake_requests') is not null
          then has_table_privilege(current_user, to_regclass('public.optiq_llm_intake_requests'), 'SELECT')
          else false end as can_read_requests,
        case when to_regclass('public.optiq_llm_intake_requests') is not null
          then has_table_privilege(current_user, to_regclass('public.optiq_llm_intake_requests'), 'INSERT')
          else false end as can_insert_requests
    `) as Array<{
      connected: boolean;
      budget_table: boolean;
      intake_requests_table: boolean;
      reserve_function: boolean;
      can_execute_reserve: boolean;
      can_read_budget: boolean;
      can_insert_budget: boolean;
      can_update_budget: boolean;
      can_read_requests: boolean;
      can_insert_requests: boolean;
    }>;

    const row = rows[0];
    if (!row) {
      return NextResponse.json(
        { ok: false, environment, connectionTargetCheck, database: { connected: true }, reason: "diagnostic_query_returned_no_rows" },
        { status: 503 }
      );
    }

    const database = {
      connected: row.connected,
      budgetTable: row.budget_table,
      intakeRequestsTable: row.intake_requests_table,
      reserveFunction: row.reserve_function,
      canExecuteReserve: row.can_execute_reserve,
      canReadBudget: row.can_read_budget,
      canInsertBudget: row.can_insert_budget,
      canUpdateBudget: row.can_update_budget,
      canReadIntakeRequests: row.can_read_requests,
      canInsertIntakeRequests: row.can_insert_requests,
    };

    const databaseReady =
      database.connected &&
      database.budgetTable &&
      database.intakeRequestsTable &&
      database.reserveFunction &&
      database.canExecuteReserve &&
      database.canReadBudget &&
      database.canInsertBudget &&
      database.canUpdateBudget &&
      database.canReadIntakeRequests &&
      database.canInsertIntakeRequests;

    const ready =
      databaseReady &&
      environment.rateLimitSecretConfigured &&
      environment.geminiApiKeyConfigured;

    return NextResponse.json(
      { ok: ready, environment, connectionTargetCheck, database },
      { status: ready ? 200 : 503 }
    );
  } catch (error) {
    console.error(
      "Optiq AI health diagnostic database check failed:",
      error instanceof Error ? error.message : "Unknown database error"
    );

    return NextResponse.json(
      {
        ok: false,
        environment,
        connectionTargetCheck,
        database: { connected: false },
        reason: "database_connection_or_diagnostic_query_failed",
        errorCode:
          typeof error === "object" && error !== null && "code" in error &&
          typeof error.code === "string"
            ? error.code.slice(0, 24)
            : null,
        errorName: error instanceof Error ? error.name : "UnknownError",
      },
      { status: 503 }
    );
  }
}
