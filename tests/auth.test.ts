import { describe, it, expect, vi, afterEach } from "vitest";
import { startSession, signSessionToken, verifySessionToken, isAdminEmail } from "../src/lib/auth";

describe("Authentication & RBAC Security", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("does not accept unconfirmed identities", async () => {
    expect(await startSession(null)).toBeNull();
    expect(await startSession({ id: "123", email: "admin@example.org" } as import("@supabase/supabase-js").User)).toBeNull();
  });

  it("signs and verifies JWT session tokens with roles", async () => {
    vi.stubEnv("JWT_SECRET", "s".repeat(48));
    const payload = {
      id: "user_test_123",
      email: "admin@example.org",
      name: "Admin User",
      role: "ADMIN" as const,
    };

    const token = await signSessionToken(payload);
    expect(typeof token).toBe("string");
    expect(token.split(".").length).toBe(3);

    const decoded = await verifySessionToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.email).toBe(payload.email);
    expect(decoded?.role).toBe("ADMIN");
  });

  it("rejects corrupted or tampered tokens", async () => {
    const tampered = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.corrupted.payload";
    const result = await verifySessionToken(tampered);
    expect(result).toBeNull();
  });

  it("only allows admins explicitly selected for this deployment", () => {
    vi.stubEnv("ADMIN_EMAIL", "");
    expect(isAdminEmail("owner@example.org")).toBe(false);
    vi.stubEnv("ADMIN_EMAIL", "owner@example.org, Second@example.org");
    expect(isAdminEmail("OWNER@example.org")).toBe(true);
    expect(isAdminEmail("second@example.org")).toBe(true);
    expect(isAdminEmail("customer@example.org")).toBe(false);
    expect(isAdminEmail(null)).toBe(false);
  });

  it("fails closed when the signing secret is missing", async () => {
    vi.stubEnv("JWT_SECRET", "");
    await expect(signSessionToken({ id: "1", email: "a@example.org", name: "A", role: "CUSTOMER" }))
      .rejects.toThrow("JWT_SECRET");
  });
});
