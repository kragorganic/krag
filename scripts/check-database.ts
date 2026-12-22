import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { postgresConfig } from "../src/lib/postgres";

const { DATABASE_URL } = parseEnv(readFileSync(".dev.vars", "utf8"));
if (!DATABASE_URL) throw new Error("Missing DATABASE_URL");
const client = new PrismaClient({ adapter: new PrismaPg(postgresConfig(DATABASE_URL, 1)) });

async function checkDatabase() {
  try {
    // Exercise the actual product/variant join without retrieving customer data.
    const sample = await client.product.findFirst({
      where: { isActive: true },
      select: { id: true, variants: { take: 1, select: { id: true } } },
    });
    console.log(sample ? "Connected to the Supabase catalog." : "Connected. No active products found.");
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : "unknown";
    console.error("Catalog query failed. Check the transaction pooler, TLS and network access. Code", code);
    process.exitCode = 1;
  } finally {
    await client.$disconnect();
  }
}

void checkDatabase();
