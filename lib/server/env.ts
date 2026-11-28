export type DatabaseProviderKind = "sqlite" | "postgresql" | "other";

export interface ServerEnvReadiness {
  nodeEnv: string;
  hasDatabaseUrl: boolean;
  databaseProvider: DatabaseProviderKind;
  hasValidAppOrigin: boolean;
  isHttpsOrigin: boolean;
  hasProductionAuthSecret: boolean;
  warnings: string[];
}

const PLACEHOLDER_SECRET_MARKERS = [
  "replace-with",
  "example",
  "changeme",
  "secret-default",
];

function detectDatabaseProvider(databaseUrl: string): DatabaseProviderKind {
  const normalized = databaseUrl.trim().toLowerCase();
  if (!normalized || normalized.startsWith("file:")) {
    return "sqlite";
  }
  if (
    normalized.startsWith("postgresql://") ||
    normalized.startsWith("postgres://")
  ) {
    return "postgresql";
  }
  return "other";
}

/**
 * Mengevaluasi kesiapan variabel environment server tanpa membocorkan nilai rahasia apa pun.
 */
export function getServerEnvReadiness(
  env: NodeJS.ProcessEnv = process.env,
): ServerEnvReadiness {
  const nodeEnv = env.NODE_ENV ?? "development";
  const databaseUrl = env.DATABASE_URL?.trim() ?? "";
  const hasDatabaseUrl = databaseUrl.length > 0;
  const databaseProvider = detectDatabaseProvider(databaseUrl);

  const rawOrigin = env.APP_ORIGIN?.trim() ?? "";
  let parsedOriginUrl: URL | null = null;
  if (rawOrigin) {
    try {
      parsedOriginUrl = new URL(rawOrigin);
    } catch {
      parsedOriginUrl = null;
    }
  }
  const hasValidAppOrigin = parsedOriginUrl !== null;
  const isHttpsOrigin = parsedOriginUrl?.protocol === "https:";

  const authSecret = env.AUTH_SECRET?.trim() ?? "";
  const lowerSecret = authSecret.toLowerCase();
  const hasPlaceholder = PLACEHOLDER_SECRET_MARKERS.some((marker) =>
    lowerSecret.includes(marker),
  );
  const hasProductionAuthSecret = authSecret.length >= 32 && !hasPlaceholder;

  const warnings: string[] = [];
  if (!hasDatabaseUrl) {
    warnings.push("DATABASE_URL belum disetel; fallback SQLite lokal dipakai.");
  }
  if (nodeEnv === "production") {
    if (!hasProductionAuthSecret) {
      warnings.push(
        "AUTH_SECRET wajib disetel minimal 32 karakter acak dan bukan nilai placeholder.",
      );
    }
    if (!hasValidAppOrigin) {
      warnings.push(
        "APP_ORIGIN belum valid; setel origin HTTPS produksi untuk validasi CSRF.",
      );
    }
    if (databaseProvider === "sqlite") {
      warnings.push(
        "DATABASE_URL memakai SQLite; gunakan PostgreSQL terkelola pada platform serverless.",
      );
    }
  }

  return {
    nodeEnv,
    hasDatabaseUrl,
    databaseProvider,
    hasValidAppOrigin,
    isHttpsOrigin,
    hasProductionAuthSecret,
    warnings,
  };
}
