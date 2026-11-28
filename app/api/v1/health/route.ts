import { getServerEnvReadiness } from "@/lib/server/env";
import { apiError, apiOk } from "@/lib/server/http";
import { logError } from "@/lib/server/logger";
import { prisma } from "@/lib/server/prisma";

/**
 * Health check operasional untuk memverifikasi koneksi database dan kesiapan env tanpa membocorkan secret.
 */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const publishedWorlds = await prisma.world.count({
      where: { publishStatus: "PUBLISHED" },
    });
    const envReadiness = getServerEnvReadiness();

    return apiOk({
      status: "healthy",
      database: "connected",
      publishedWorlds,
      appVersion: "0.1.0",
      uptimeSeconds: Math.floor(process.uptime()),
      environment: {
        nodeEnv: envReadiness.nodeEnv,
        databaseProvider: envReadiness.databaseProvider,
        hasValidAppOrigin: envReadiness.hasValidAppOrigin,
        isHttpsOrigin: envReadiness.isHttpsOrigin,
        hasProductionAuthSecret: envReadiness.hasProductionAuthSecret,
        warningCount: envReadiness.warnings.length,
      },
    });
  } catch (err) {
    logError("healthcheck_db_failed", {
      reason: err instanceof Error ? err.name : "unknown",
    });
    return apiError(
      503,
      "SERVICE_UNAVAILABLE",
      "Layanan basis data sedang tidak tersedia.",
    );
  }
}
