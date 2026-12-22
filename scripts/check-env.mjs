import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { z } from "zod";

if (process.argv.includes("--vercel") && !process.env.VERCEL) process.exit(0);
const cloudflare = process.argv.includes("--cloudflare");
if (!cloudflare && !process.env.VERCEL && existsSync(".env")) process.loadEnvFile(".env");

if (cloudflare && (!existsSync(".krag-stage") || existsSync(".env"))) {
  throw new Error("Build from the clean .cloudflare-deploy directory. Run npm run cf:prepare first.");
}
const env = cloudflare ? {
  ...parseEnv(readFileSync(".env.production", "utf8")),
  ...parseEnv(readFileSync(".dev.vars", "utf8")),
} : process.env;
const problems = new Set();
const production = cloudflare || env.VERCEL_ENV === "production";
function check(name, valid) {
  if (!valid) problems.add(name);
}
function url(name) {
  const value = env[name];
  if (!value || !URL.canParse(value)) return null;
  return new URL(value);
}

const app = url("NEXT_PUBLIC_APP_URL");
const auth = url("NEXT_PUBLIC_SUPABASE_URL");
check("NEXT_PUBLIC_APP_URL", app && app.origin === env.NEXT_PUBLIC_APP_URL &&
  (app.protocol === "https:" || (!production && !env.VERCEL && app.hostname === "localhost")));
check("NEXT_PUBLIC_SUPABASE_URL", auth && /^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(auth.href));
check("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", /^sb_publishable_[A-Za-z0-9_-]{20,}$/.test(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ""));
check("JWT_SECRET", env.JWT_SECRET?.trim().length >= 32);
check("ADMIN_EMAIL", env.ADMIN_EMAIL?.split(",").every(value => z.email().safeParse(value.trim()).success));

for (const name of cloudflare ? ["DATABASE_URL"] : ["DATABASE_URL", "DIRECT_URL"]) {
  const db = url(name);
  const pooled = name === "DATABASE_URL";
  const ref = auth?.hostname.split(".")[0];
  check(name, db && ["postgres:", "postgresql:"].includes(db.protocol) && db.password &&
    db.searchParams.get("sslmode") === "require" &&
    ((db.hostname.endsWith(".pooler.supabase.com") && db.username.endsWith("." + ref)) ||
      (!pooled && db.hostname === "db." + ref + ".supabase.co")) &&
    (pooled ? db.port === "6543" && db.searchParams.get("pgbouncer") === "true"
      : db.port === "5432" && !db.searchParams.has("pgbouncer")));
}

for (const names of [
  ["ESEWA_PAYMENT_URL", "ESEWA_MERCHANT_CODE", "ESEWA_SECRET_KEY"],
  ["KHALTI_API_URL", "KHALTI_SECRET_KEY"],
]) {
  if (!names.some(name => env[name])) continue;
  for (const name of names) check(name, env[name]?.trim());
  check(names[0], url(names[0])?.protocol === "https:");
}
if (production) {
  check("ESEWA_MERCHANT_CODE", env.ESEWA_MERCHANT_CODE !== "EPAYTEST");
  check("ESEWA_PAYMENT_URL", !env.ESEWA_PAYMENT_URL?.includes("rc-epay."));
  check("KHALTI_SECRET_KEY", !env.KHALTI_SECRET_KEY?.startsWith("test_"));
  check("KHALTI_API_URL", !env.KHALTI_API_URL?.includes("dev.khalti."));
}
if (problems.size) {
  console.error("Missing or invalid deployment settings: " + [...problems].join(", "));
  process.exitCode = 1;
} else {
  console.log("Environment format and project references checked. No connections made.");
}
