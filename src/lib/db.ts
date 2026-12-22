import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { after } from "next/server";
import { postgresConfig } from "./postgres";

declare global {
  var storeDatabase: { client: PrismaClient; url: string } | undefined;
}

function createClient(url: string, max: number) {
  return new PrismaClient({
    adapter: new PrismaPg(postgresConfig(url, max)),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

// A Worker isolate can handle several simultaneous requests. Sockets belong to
// the request that opened them. Share a small pool only within that request.
const requests = new WeakMap<object, PrismaClient>();

export function getDb(): PrismaClient {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Missing DATABASE_URL");

  if (process.env.KRAG_CLOUDFLARE === "1") {
    const { ctx } = getCloudflareContext();
    const existing = requests.get(ctx);
    if (existing) return existing;
    const client = createClient(url, 2);
    requests.set(ctx, client);
    after(async () => {
      requests.delete(ctx);
      await client.$disconnect();
    });
    return client;
  }

  // Node development and self-hosted Next.js can keep a pool across requests.
  const existing = globalThis.storeDatabase;
  if (existing?.url === url) return existing.client;
  if (existing) void existing.client.$disconnect();
  const client = createClient(url, 4);
  globalThis.storeDatabase = { client, url };
  return client;
}
