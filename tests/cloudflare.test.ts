import { describe, expect, it, vi, beforeEach } from "vitest";
import { postgresConfig } from "../src/lib/postgres";

const mocks = vi.hoisted(() => ({
  ctx: {}, env: undefined as { HYPERDRIVE?: { connectionString?: string } } | undefined, after: vi.fn(), disconnect: vi.fn(),
  pgConfigs: [] as Array<{ connectionString: string }>,
}));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: () => ({ ctx: mocks.ctx, env: mocks.env }),
}));
vi.mock("next/server", () => ({ after: mocks.after }));
vi.mock("@prisma/adapter-pg", () => ({
  PrismaPg: class {
    constructor(config: { connectionString: string }) {
      mocks.pgConfigs.push(config);
    }
  },
}));
vi.mock("@prisma/client", () => ({
  PrismaClient: class { $disconnect = mocks.disconnect; },
}));
import { getDb } from "../src/lib/db";

const url = "postgresql://postgres.test:fake@aws-0-region.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=4&sslmode=require";
describe("Cloudflare database access", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.ctx = {};
    mocks.env = undefined;
    mocks.pgConfigs.length = 0;
    vi.stubEnv("DATABASE_URL", url);
    vi.stubEnv("KRAG_CLOUDFLARE", "1");
    return () => { vi.unstubAllEnvs(); };
  });

  it("verifies TLS and removes Prisma-only options from the pg connection", () => {
    const config = postgresConfig(url, 2);
    expect(config.max).toBe(2);
    const db = new URL(config.connectionString);
    expect(db.port).toBe("6543");
    expect(db.password).toBe("fake");
    expect(db.search).toBe("");
    expect(config.ssl).toMatchObject({
      rejectUnauthorized: true,
    });
    expect(config.ssl?.ca).toContain("-----BEGIN CERTIFICATE-----");
  });

  it("reuses within each request and closes only that request's client", async () => {
    const first = getDb();
    expect(getDb()).toBe(first);
    mocks.ctx = {};
    const second = getDb();
    expect(second).not.toBe(first);
    expect(mocks.after).toHaveBeenCalledTimes(2);
    await mocks.after.mock.calls[0][0]();
    expect(mocks.disconnect).toHaveBeenCalledTimes(1);
    expect(getDb()).toBe(second);
    await mocks.after.mock.calls[1][0]();
    expect(mocks.disconnect).toHaveBeenCalledTimes(2);
  });

  it("prefers the Hyperdrive binding connection string when available", () => {
    mocks.env = {
      HYPERDRIVE: {
        connectionString: "postgresql://hyperdrive:pass@hyperdrive.local:5432/postgres",
      },
    };
    getDb();
    expect(mocks.pgConfigs.at(-1)?.connectionString).toBe(
      "postgresql://hyperdrive:pass@hyperdrive.local:5432/postgres",
    );
  });
});
