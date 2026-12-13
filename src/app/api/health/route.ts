import { NextResponse } from "next/server";
import { getNeonSql } from "@/lib/neon";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Safe deployment diagnostics. Never return connection strings, secrets,
 * SQL errors, database names, or caller information to the browser.
 */
export async function GET() {
  const environment = {
    databaseUrlConfigured: Boolean(process.env.DATABASE_URL?.trim()),
    rateLimitSecretConfigured:
      (process.env.RATE_LIMIT_HASH_SECRET?.trim().length ?? 0) >= 32,
    geminiApiKeyConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  };

  if (!environment.databaseUrlConfigured) {
    return NextResponse.json(
      { ok: false, environment, database: { connected: false }, reason: "database_url_missing" },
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
        has_function_privilege(
          current_user,
          'public.optiq_reserve_ai_intake(text,numeric,numeric,integer,integer)',
          'EXECUTE'
        ) as can_execute_reserve,
        has_table_privilege(current_user, 'public.optiq_daily_llm_budget', 'SELECT') as can_read_budget,
        has_table_privilege(current_user, 'public.optiq_daily_llm_budget', 'INSERT') as can_insert_budget,
        has_table_privilege(current_user, 'public.optiq_daily_llm_budget', 'UPDATE') as can_update_budget,
        has_table_privilege(current_user, 'public.optiq_llm_intake_requests', 'SELECT') as can_read_requests,
        has_table_privilege(current_user, 'public.optiq_llm_intake_requests', 'INSERT') as can_insert_requests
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
        { ok: false, environment, database: { connected: true }, reason: "diagnostic_query_returned_no_rows" },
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

    return NextResponse.json(
      { ok: databaseReady && environment.rateLimitSecretConfigured && environment.geminiApiKeyConfigured, environment, database },
      { status: databaseReady ? 200 : 503 }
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
        database: { connected: false },
        reason: "database_connection_or_diagnostic_query_failed",
      },
      { status: 503 }
    );
  }
}
