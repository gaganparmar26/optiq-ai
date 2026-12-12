import "server-only";

import { neon } from "@neondatabase/serverless";

let cachedSql: ReturnType<typeof neon> | undefined;

/**
 * Returns the Neon SQL client for trusted server-side code only.
 * DATABASE_URL must be the pooled Neon connection string in server env.
 */
export function getNeonSql() {
  const connectionString = process.env.DATABASE_URL?.trim();

  if (!connectionString) {
    throw new Error("Neon database is not configured. Set DATABASE_URL.");
  }

  if (!cachedSql) {
    cachedSql = neon(connectionString);
  }

  return cachedSql;
}

/** Lightweight connectivity check for health checks and smoke tests. */
export async function checkNeonConnection(): Promise<boolean> {
  const sql = getNeonSql();
  const rows = (await sql`select 1 as connected`) as Array<{ connected: number }>;
  return rows[0]?.connected === 1;
}
