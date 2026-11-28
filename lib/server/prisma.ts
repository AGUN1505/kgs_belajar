import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  __kgsPrisma?: PrismaClient;
  __kgsPrismaUrl?: string;
};

/**
 * Memastikan URL PostgreSQL pooler port 6543 (Supabase Supavisor) memakai `?pgbouncer=true`
 * agar Prisma tidak bentrok prepared statement saat dijalankan di Next.js / serverless.
 */
export function normalizePrismaDatabaseUrl(rawUrl?: string): string | undefined {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return undefined;
  }

  try {
    const parsed = new URL(trimmed);
    const isPostgres =
      parsed.protocol === "postgresql:" || parsed.protocol === "postgres:";
    if (isPostgres && parsed.port === "6543") {
      let changed = false;
      if (!parsed.searchParams.has("pgbouncer")) {
        parsed.searchParams.set("pgbouncer", "true");
        changed = true;
      }
      if (process.env.VERCEL === "1") {
        if (!parsed.searchParams.has("connection_limit")) {
          parsed.searchParams.set("connection_limit", "5");
          changed = true;
        }
        if (!parsed.searchParams.has("pool_timeout")) {
          parsed.searchParams.set("pool_timeout", "20");
          changed = true;
        }
      }
      if (changed) {
        return parsed.toString();
      }
    }
    return trimmed;
  } catch {
    return trimmed;
  }
}

/**
 * Menghasilkan singleton PrismaClient yang mengikuti `process.env.DATABASE_URL` aktif
 * dan aman untuk hot-reload Next.js maupun isolasi DB pengujian.
 */
export function getPrismaClient(): PrismaClient {
  const currentUrl = normalizePrismaDatabaseUrl(process.env.DATABASE_URL);
  if (
    !globalForPrisma.__kgsPrisma ||
    globalForPrisma.__kgsPrismaUrl !== (currentUrl ?? "")
  ) {
    globalForPrisma.__kgsPrisma = new PrismaClient({
      ...(currentUrl ? { datasources: { db: { url: currentUrl } } } : {}),
      log:
        process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    });
    globalForPrisma.__kgsPrismaUrl = currentUrl ?? "";
  }
  return globalForPrisma.__kgsPrisma;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
