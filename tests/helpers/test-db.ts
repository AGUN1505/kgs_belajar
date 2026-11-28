import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

export interface IsolatedSchemaHandle {
  schemaName: string;
  schemaUrl: string;
  adminUrl: string;
  prevDatabaseUrl: string | undefined;
  prevDirectUrl: string | undefined;
}

const VALID_SCHEMA_RE = /^vitest_[a-z0-9_]{1,40}$/;

function loadDotEnvIfNeeded(): void {
  if (process.env.DIRECT_URL && process.env.DATABASE_URL) {
    return;
  }
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) {
    return;
  }
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }
    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) {
      continue;
    }
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

function buildSchemaUrls(schemaName: string): {
  adminUrl: string;
  schemaUrl: string;
} {
  loadDotEnvIfNeeded();
  const baseUrl =
    process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();
  if (!baseUrl) {
    throw new Error(
      "DIRECT_URL atau DATABASE_URL wajib tersedia untuk test integrasi PostgreSQL.",
    );
  }

  const parsed = new URL(baseUrl);
  if (parsed.protocol !== "postgresql:" && parsed.protocol !== "postgres:") {
    throw new Error(
      `Test integrasi membutuhkan URL PostgreSQL, tetapi menerima protokol: ${parsed.protocol}`,
    );
  }

  parsed.searchParams.delete("pgbouncer");
  parsed.searchParams.delete("schema");
  const adminUrl = parsed.toString();

  const schemaParsed = new URL(adminUrl);
  schemaParsed.searchParams.set("schema", schemaName);
  const schemaUrl = schemaParsed.toString();

  return { adminUrl, schemaUrl };
}

async function executeSchemaSql(adminUrl: string, sql: string): Promise<void> {
  const adminClient = new PrismaClient({
    datasources: { db: { url: adminUrl } },
  });
  try {
    await adminClient.$executeRawUnsafe(sql);
  } finally {
    await adminClient.$disconnect();
  }
}

/**
 * Menyiapkan schema PostgreSQL terisolasi berawalan `vitest_` tanpa menyentuh schema `public`.
 */
export async function prepareIsolatedTestSchema(
  schemaName: string,
): Promise<IsolatedSchemaHandle> {
  if (!VALID_SCHEMA_RE.test(schemaName)) {
    throw new Error(
      `Nama schema test tidak valid (harus cocok ${VALID_SCHEMA_RE.source}): ${schemaName}`,
    );
  }

  const prevDatabaseUrl = process.env.DATABASE_URL;
  const prevDirectUrl = process.env.DIRECT_URL;
  const { adminUrl, schemaUrl } = buildSchemaUrls(schemaName);

  await executeSchemaSql(adminUrl, `DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
  await executeSchemaSql(adminUrl, `CREATE SCHEMA "${schemaName}"`);

  process.env.DATABASE_URL = schemaUrl;
  process.env.DIRECT_URL = schemaUrl;

  execSync("npx prisma migrate deploy", {
    cwd: process.cwd(),
    env: {
      ...process.env,
      DATABASE_URL: schemaUrl,
      DIRECT_URL: schemaUrl,
    },
    stdio: "pipe",
  });

  return {
    schemaName,
    schemaUrl,
    adminUrl,
    prevDatabaseUrl,
    prevDirectUrl,
  };
}

/**
 * Menutup koneksi Prisma aplikasi, menghapus schema sementara `vitest_*`, dan memulihkan env semula.
 */
export async function cleanupIsolatedTestSchema(
  handle: IsolatedSchemaHandle | undefined,
  appPrisma: PrismaClient,
): Promise<void> {
  await appPrisma.$disconnect();
  if (!handle) {
    return;
  }

  try {
    await executeSchemaSql(
      handle.adminUrl,
      `DROP SCHEMA IF EXISTS "${handle.schemaName}" CASCADE`,
    );
  } finally {
    if (handle.prevDatabaseUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = handle.prevDatabaseUrl;
    }

    if (handle.prevDirectUrl === undefined) {
      delete process.env.DIRECT_URL;
    } else {
      process.env.DIRECT_URL = handle.prevDirectUrl;
    }
  }
}
