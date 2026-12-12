import "server-only";

import { createHmac } from "node:crypto";
import { isSupabaseAdminConfigured, supabaseAdminRpc } from "./supabase-admin";

export type RateLimitResult = {
  allowed: boolean;
  reason?: string;
  remaining?: number;
};

export function isServerSecurityConfigured(): boolean {
  return (
    isSupabaseAdminConfigured() &&
    Boolean((process.env.RATE_LIMIT_HASH_SECRET || "").trim().length >= 32)
  );
}

export function hashRequestIp(request: Request): string {
  const secret = process.env.RATE_LIMIT_HASH_SECRET?.trim();

  if (!secret || secret.length < 32) {
    throw new Error("RATE_LIMIT_HASH_SECRET must contain at least 32 characters.");
  }

  const directIp =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-real-ip");
  const forwardedFor = request.headers.get("x-forwarded-for");
  const forwardedIp = forwardedFor
    ?.split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .at(-1);

  // Unknown callers share one bucket so missing proxy IP data fails closed.
  const ip = directIp?.trim() || forwardedIp || "unknown";

  return createHmac("sha256", secret).update(ip).digest("hex");
}

export async function checkPersistentRateLimit(
  ipHash: string,
  routeKey: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  if (!isSupabaseAdminConfigured()) {
    throw new Error("Supabase is not configured.");
  }

  return supabaseAdminRpc<RateLimitResult>("optiq_check_ip_rate_limit", {
    p_ip_hash: ipHash,
    p_route_key: routeKey,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
}
