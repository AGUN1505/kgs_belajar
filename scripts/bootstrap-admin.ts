import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { hashPassword, normalizeEmail } from "../lib/server/auth";
import { normalizePrismaDatabaseUrl } from "../lib/server/prisma";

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

async function main() {
  loadDotEnvIfNeeded();

  const rawEmail = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim() ?? "";
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD ?? "";
  const displayName =
    process.env.BOOTSTRAP_ADMIN_NAME?.trim() || "Admin Kurikulum";

  if (!rawEmail || !rawEmail.includes("@")) {
    console.error(
      "[bootstrap-admin] BOOTSTRAP_ADMIN_EMAIL wajib diisi dengan format email valid.",
    );
    process.exit(1);
  }

  if (password.length < 12) {
    console.error(
      "[bootstrap-admin] BOOTSTRAP_ADMIN_PASSWORD wajib diisi minimal 12 karakter.",
    );
    process.exit(1);
  }

  const email = normalizeEmail(rawEmail);
  const passwordHash = await hashPassword(password);
  const cliUrl =
    process.env.DIRECT_URL?.trim() ||
    normalizePrismaDatabaseUrl(process.env.DATABASE_URL);
  const prisma = new PrismaClient(
    cliUrl ? { datasources: { db: { url: cliUrl } } } : undefined,
  );

  try {
    const user = await prisma.user.upsert({
      where: { email },
      update: {
        role: "ADMIN",
        passwordHash,
      },
      create: {
        email,
        passwordHash,
        role: "ADMIN",
      },
    });

    await prisma.playerProfile.upsert({
      where: { userId: user.id },
      update: {
        displayName,
        roleLabel: "Admin Kurikulum",
      },
      create: {
        userId: user.id,
        displayName,
        roleLabel: "Admin Kurikulum",
        avatarId: "coder-purple",
        bio: "Akun administrator kurikulum.",
        totalXp: 0,
        level: 1,
      },
    });

    console.log(
      JSON.stringify({
        ok: true,
        userId: user.id,
        email: user.email,
        role: user.role,
        displayName,
      }),
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(
    `[bootstrap-admin] Gagal menyiapkan admin: ${err instanceof Error ? err.message : "unknown"}`,
  );
  process.exit(1);
});
