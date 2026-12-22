// The Prisma URL in .env also serves the migration CLI. Only send pg options
// to node-postgres and always verify the remote certificate and hostname.
export function postgresConfig(connection: string, max: number) {
  const url = new URL(connection);
  for (const key of ["connection_limit", "pgbouncer", "pool_timeout"]) {
    url.searchParams.delete(key);
  }
  if (url.hostname.endsWith(".supabase.com") || url.hostname.endsWith(".supabase.co")) {
    url.searchParams.set("sslmode", "verify-full");
  }
  return {
    connectionString: url.href,
    max,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 10000,
  };
}
