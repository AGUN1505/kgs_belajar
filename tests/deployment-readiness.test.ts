import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { GET as healthGet } from "@/app/api/v1/health/route";
import { getServerEnvReadiness } from "@/lib/server/env";
import { prisma } from "@/lib/server/prisma";
import { seedDatabase } from "@/lib/server/seed-curriculum";
import {
  cleanupIsolatedTestSchema,
  type IsolatedSchemaHandle,
  prepareIsolatedTestSchema,
} from "./helpers/test-db";

describe("Deployment readiness & health endpoint", () => {
  let dbHandle: IsolatedSchemaHandle | undefined;
  const prevAuthSecret = process.env.AUTH_SECRET;
  const prevAppOrigin = process.env.APP_ORIGIN;

  beforeAll(async () => {
    dbHandle = await prepareIsolatedTestSchema("vitest_deploy");
    process.env.AUTH_SECRET = "deploy-test-secret-with-more-than-32-characters";
    process.env.APP_ORIGIN = "https://belajar-html-css.example";

    await seedDatabase(prisma, { includeDemoUsers: false });
  });

  afterAll(async () => {
    await cleanupIsolatedTestSchema(dbHandle, prisma);
    if (prevAuthSecret === undefined) {
      delete process.env.AUTH_SECRET;
    } else {
      process.env.AUTH_SECRET = prevAuthSecret;
    }
    if (prevAppOrigin === undefined) {
      delete process.env.APP_ORIGIN;
    } else {
      process.env.APP_ORIGIN = prevAppOrigin;
    }
  });

  it("mengevaluasi kesiapan environment produksi vs placeholder secara akurat", () => {
    const prodReady = getServerEnvReadiness({
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://user:pass@db.example:5432/kgs",
      AUTH_SECRET: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8",
      APP_ORIGIN: "https://kgs-web.vercel.app",
    });
    expect(prodReady.databaseProvider).toBe("postgresql");
    expect(prodReady.hasDatabaseUrl).toBe(true);
    expect(prodReady.hasValidAppOrigin).toBe(true);
    expect(prodReady.isHttpsOrigin).toBe(true);
    expect(prodReady.hasProductionAuthSecret).toBe(true);
    expect(prodReady.warnings).toHaveLength(0);

    const weakProd = getServerEnvReadiness({
      NODE_ENV: "production",
      DATABASE_URL: "file:./dev.db",
      AUTH_SECRET: "replace-with-random-secret-at-least-32-chars",
      APP_ORIGIN: "bukan-url-valid",
    });
    expect(weakProd.databaseProvider).toBe("sqlite");
    expect(weakProd.hasProductionAuthSecret).toBe(false);
    expect(weakProd.hasValidAppOrigin).toBe(false);
    expect(weakProd.warnings.length).toBeGreaterThanOrEqual(3);

    const devLocal = getServerEnvReadiness({
      NODE_ENV: "development",
    });
    expect(devLocal.databaseProvider).toBe("sqlite");
    expect(devLocal.hasDatabaseUrl).toBe(false);
    expect(devLocal.warnings).toHaveLength(1);
  });

  it("mengembalikan status healthy 200 dengan Cache-Control no-store tanpa membocorkan secret", async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")?.toLowerCase()).toContain("no-store");

    const text = await res.text();
    expect(dbHandle?.schemaUrl).toBeTruthy();
    expect(text).not.toContain(dbHandle!.schemaUrl);
    if (dbHandle?.prevDatabaseUrl) {
      expect(text).not.toContain(dbHandle.prevDatabaseUrl);
    }
    expect(text).not.toContain("deploy-test-secret-with-more-than-32-characters");

    const json = JSON.parse(text);
    expect(json.ok).toBe(true);
    expect(json.data.status).toBe("healthy");
    expect(json.data.database).toBe("connected");
    expect(json.data.publishedWorlds).toBe(5);
    expect(json.data.environment.databaseProvider).toBe("postgresql");
    expect(json.data.environment.hasProductionAuthSecret).toBe(true);
    expect(json.data.environment.isHttpsOrigin).toBe(true);
  });
});
