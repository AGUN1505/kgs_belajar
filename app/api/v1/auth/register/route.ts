import { Prisma } from "@prisma/client";
import type { NextRequest } from "next/server";
import { z } from "zod";
import {
  attachSessionCookie,
  createUserSession,
  hashPassword,
  normalizeEmail,
} from "@/lib/server/auth";
import {
  apiError,
  apiOk,
  assertSameOrigin,
  getClientIp,
  parseJsonBody,
} from "@/lib/server/http";
import { logInfo, logWarn } from "@/lib/server/logger";
import { prisma } from "@/lib/server/prisma";
import { RATE_LIMIT_QUOTAS, serverRateLimiter } from "@/lib/server/rate-limit";

const registerSchema = z
  .object({
    email: z
      .string({ error: "Email wajib diisi." })
      .trim()
      .email("Format email tidak valid.")
      .max(120, "Email maksimal 120 karakter."),
    password: z
      .string({ error: "Password wajib diisi." })
      .min(8, "Password minimal 8 karakter.")
      .max(128, "Password maksimal 128 karakter."),
    displayName: z
      .string()
      .trim()
      .min(2, "Nama tampilan minimal 2 karakter.")
      .max(32, "Nama tampilan maksimal 32 karakter.")
      .optional(),
  })
  .strict();

export async function POST(request: NextRequest) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const ip = getClientIp(request);
  const quota = serverRateLimiter.consume(
    `register:${ip}`,
    RATE_LIMIT_QUOTAS.authRegister.limit,
    RATE_LIMIT_QUOTAS.authRegister.windowMs,
  );
  if (!quota.allowed) {
    return apiError(
      429,
      "RATE_LIMITED",
      "Terlalu banyak percobaan registrasi. Silakan coba beberapa saat lagi.",
      undefined,
      { "Retry-After": String(quota.retryAfterSeconds) },
    );
  }

  const parsed = await parseJsonBody(request, registerSchema, 8_192);
  if (!parsed.success) return parsed.response;

  const email = normalizeEmail(parsed.data.email);
  const rawName = (parsed.data.displayName ?? "Petualang Kode")
    .replace(/[<>]/g, "")
    .trim();
  const displayName = rawName.length >= 2 ? rawName : "Petualang Kode";
  const passwordHash = await hashPassword(parsed.data.password);

  try {
    const created = await prisma.$transaction(async (tx) => {
      const existing = await tx.user.findUnique({ where: { email } });
      if (existing) {
        return null;
      }

      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          role: "LEARNER",
          profile: {
            create: {
              displayName,
              roleLabel: "Petualang Pemula",
              avatarId: "coder-emerald",
              bio: "",
              totalXp: 0,
              level: 1,
            },
          },
        },
        include: {
          profile: true,
        },
      });

      return user;
    });

    if (!created) {
      logWarn("auth_register_conflict", { ip });
      return apiError(409, "CONFLICT", "Email tersebut sudah terdaftar.");
    }

    const session = await createUserSession(created.id, prisma);
    const response = apiOk(
      {
        user: {
          id: created.id,
          email: created.email,
          role: created.role,
        },
        profile: created.profile
          ? {
              displayName: created.profile.displayName,
              roleLabel: created.profile.roleLabel,
              avatarId: created.profile.avatarId,
              bio: created.profile.bio,
              totalXp: created.profile.totalXp,
              level: created.profile.level,
            }
          : null,
      },
      { status: 201 },
    );

    attachSessionCookie(response, session.token, session.expiresAt, request);
    logInfo("auth_register_success", { userId: created.id });
    return response;
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return apiError(409, "CONFLICT", "Email tersebut sudah terdaftar.");
    }
    throw err;
  }
}
