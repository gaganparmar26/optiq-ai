import { afterEach, describe, expect, it, vi } from "vitest";
import {
  hashRequestIp,
  isServerSecurityConfigured,
} from "../server-security";

vi.mock("server-only", () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Neon server security configuration", () => {
  it("requires DATABASE_URL and a 32 character hash secret", () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("RATE_LIMIT_HASH_SECRET", "x".repeat(32));
    expect(isServerSecurityConfigured()).toBe(false);

    vi.stubEnv("DATABASE_URL", "postgresql://example");
    vi.stubEnv("RATE_LIMIT_HASH_SECRET", "short");
    expect(isServerSecurityConfigured()).toBe(false);

    vi.stubEnv("DATABASE_URL", "postgresql://example");
    vi.stubEnv("RATE_LIMIT_HASH_SECRET", "x".repeat(32));
    expect(isServerSecurityConfigured()).toBe(true);
  });

  it("hashes the caller IP without exposing the raw address", () => {
    vi.stubEnv("RATE_LIMIT_HASH_SECRET", "s".repeat(32));
    const request = new Request("https://example.test/api/intake", {
      headers: { "x-forwarded-for": "198.51.100.10, 203.0.113.8" },
    });

    const hash = hashRequestIp(request);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hash).not.toContain("203.0.113.8");
  });

  it("fails closed when the hash secret is missing or too short", () => {
    vi.stubEnv("RATE_LIMIT_HASH_SECRET", "short");
    const request = new Request("https://example.test/api/intake");
    expect(() => hashRequestIp(request)).toThrow(
      "RATE_LIMIT_HASH_SECRET must contain at least 32 characters."
    );
  });
});
