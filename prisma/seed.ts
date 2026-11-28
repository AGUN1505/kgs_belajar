import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { normalizePrismaDatabaseUrl } from "../lib/server/prisma";
import { seedDatabase } from "../lib/server/seed-curriculum";

function loadDotEnvIfNeeded(): void {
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

loadDotEnvIfNeeded();

const cliUrl =
  process.env.DIRECT_URL?.trim() ||
  normalizePrismaDatabaseUrl(process.env.DATABASE_URL);

const prisma = new PrismaClient(
  cliUrl ? { datasources: { db: { url: cliUrl } } } : undefined,
);

async function main() {
  await seedDatabase(prisma, {
    includeDemoUsers: process.env.NODE_ENV !== "production",
  });
  console.log("[seed] Kurikulum awal dan data development berhasil ditanam.");
}

main()
  .catch((err) => {
    console.error("[seed] Gagal menanam data awal:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
