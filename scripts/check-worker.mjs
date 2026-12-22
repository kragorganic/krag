import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";

// OpenNext compiles project .env files into the Worker. Check its output
// before deploying so that only Wrangler's encrypted bindings carry secrets.
const secrets = parseEnv(readFileSync(".dev.vars", "utf8"));
const envModule = readFileSync(".open-next/cloudflare/next-env.mjs", "utf8");
if (/["'](?:DATABASE_URL|DIRECT_URL|JWT_SECRET|ADMIN_EMAIL|KHALTI_SECRET_KEY|ESEWA_SECRET_KEY)["']\s*:/.test(envModule)) {
  throw new Error("A private variable was compiled into OpenNext. Build from the clean staging folder.");
}
const needles = Object.entries(secrets).filter(([key]) => key === "DATABASE_URL" || key.endsWith("_KEY") || key === "JWT_SECRET");
for (const entry of readdirSync(".open-next", { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const file = join(entry.parentPath, entry.name);
  if (/^(\.env(\..+)?|\.dev\.vars.*|.*\.db)$/.test(entry.name) && file.includes("assets")) {
    throw new Error("Unexpected private file in the public assets.");
  }
  const bytes = readFileSync(file);
  for (const [name, secret] of needles) {
    if (secret && bytes.includes(secret)) throw new Error("Worker output contains " + name);
  }
}
console.log("Checked Worker files for private settings.");
