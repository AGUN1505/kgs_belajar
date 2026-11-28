import type { NextRequest } from "next/server";
import { z } from "zod";
import {
  attachSessionCookie,
  createUserSession,
  normalizeEmail,
  verifyPassword,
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

const loginSchema = z
  .object({
    email: z
      .string({ error: "Email wajib diisi." })
      .trim()
      .email("Format email tidak valid.")
      .max(120),
    password: z
      .string({ error: "Password wajib diisi." })
      .min(1, "Password wajib diisi.")
      .max(128),
  })
  .strict();

export async function POST(request: NextRequest) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const parsed = await parseJsonBody(request, loginSchema, 8_192);
  if (!parsed.success) return parsed.response;

  const email = normalizeEmail(parsed.data.email);
  const ip = getClientIp(request);
  const quota = serverRateLimiter.consume(
    `login:${ip}:${email}`,
    RATE_LIMIT_QUOTAS.authLogin.limit,
    RATE_LIMIT_QUOTAS.authLogin.windowMs,
  );
  if (!quota.allowed) {
    return apiError(
      429,
      "RATE_LIMITED",
      "Terlalu banyak percobaan login. Silakan tunggu beberapa menit sebelum mencoba lagi.",
      undefined,
      { "Retry-After": String(quota.retryAfterSeconds) },
    );
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { profile: true },
  });

  if (!user) {
    logWarn("auth_login_failed", { reason: "unknown_user", ip });
    return apiError(401, "UNAUTHORIZED", "Email atau password tidak sesuai.");
  }

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!valid) {
    logWarn("auth_login_failed", { userId: user.id, reason: "bad_password" });
    return apiError(401, "UNAUTHORIZED", "Email atau password tidak sesuai.");
  }

  const session = await createUserSession(user.id, prisma);
  const response = apiOk({
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    profile: user.profile
      ? {
          displayName: user.profile.displayName,
          roleLabel: user.profile.roleLabel,
          avatarId: user.profile.avatarId,
          bio: user.profile.bio,
          totalXp: user.profile.totalXp,
          level: user.profile.level,
        }
      : null,
  });

  attachSessionCookie(response, session.token, session.expiresAt, request);
  logInfo("auth_login_success", { userId: user.id });
  return response;
}
