import fs from "node:fs";
import path from "node:path";

function loadDotEnvIfNeeded() {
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

function formatTimestamp(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function main() {
  loadDotEnvIfNeeded();
  const databaseUrl = (process.env.DATABASE_URL || "file:./dev.db").trim();

  if (!databaseUrl.startsWith("file:")) {
    console.log(
      JSON.stringify({
        ok: true,
        skipped: true,
        message:
          "DATABASE_URL bukan SQLite file. Gunakan pg_dump --format=custom atau snapshot provider untuk backup PostgreSQL (lihat docs/deployment-guide.md).",
      }),
    );
    return;
  }

  const relativeOrAbsFile = databaseUrl.slice("file:".length).split("?")[0];
  const sourcePath = path.isAbsolute(relativeOrAbsFile)
    ? relativeOrAbsFile
    : path.resolve(process.cwd(), "prisma", relativeOrAbsFile);

  if (!fs.existsSync(sourcePath)) {
    console.error(
      `[db:backup] File SQLite sumber tidak ditemukan di: ${sourcePath}`,
    );
    process.exit(1);
  }

  const backupsDir = path.resolve(process.cwd(), "prisma", "backups");
  fs.mkdirSync(backupsDir, { recursive: true });

  const parsed = path.parse(sourcePath);
  const stamp = formatTimestamp(new Date());
  const backupFileName = `${parsed.name}-${stamp}${parsed.ext || ".db"}`;
  const backupPath = path.join(backupsDir, backupFileName);

  fs.copyFileSync(sourcePath, backupPath);
  const stats = fs.statSync(backupPath);

  console.log(
    JSON.stringify({
      ok: true,
      source: sourcePath,
      backupPath,
      sizeBytes: stats.size,
    }),
  );
}

main();
