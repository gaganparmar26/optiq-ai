import "server-only";

export class SupabaseAdminError extends Error {
  status: number;
  details: string;

  constructor(message: string, status: number, details: string) {
    super(message);
    this.name = "SupabaseAdminError";
    this.status = status;
    this.details = details;
  }
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

function getSupabaseConfig(): { url: string; serviceRoleKey: string } {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceRoleKey) {
    throw new Error("Supabase server configuration is missing.");
  }

  return {
    url: url.replace(/\/+$/, ""),
    serviceRoleKey,
  };
}

/**
 * Server-only Supabase Data API helper.
 * Never import this module into a client component.
 */
export async function supabaseAdminRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const { url, serviceRoleKey } = getSupabaseConfig();
  const headers = new Headers(init.headers);

  headers.set("apikey", serviceRoleKey);
  headers.set("Authorization", `Bearer ${serviceRoleKey}`);

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${url}/rest/v1/${path.replace(/^\/+/, "")}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new SupabaseAdminError(
      `Supabase request failed with status ${response.status}.`,
      response.status,
      responseText.slice(0, 2000)
    );
  }

  if (!responseText) {
    return null as T;
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    throw new Error("Supabase returned an invalid JSON response.");
  }
}

export async function supabaseAdminRpc<T>(
  functionName: string,
  parameters: Record<string, unknown>
): Promise<T> {
  if (!/^[a-z][a-z0-9_]*$/.test(functionName)) {
    throw new Error("Invalid Supabase RPC function name.");
  }

  return supabaseAdminRequest<T>(`rpc/${functionName}`, {
    method: "POST",
    body: JSON.stringify(parameters),
  });
}
