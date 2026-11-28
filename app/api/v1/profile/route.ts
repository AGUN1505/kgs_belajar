import type { NextRequest } from "next/server";
import { z } from "zod";
import { getLevelProgress } from "@/lib/gamification";
import { requireSession } from "@/lib/server/auth";
import { apiError, apiOk, assertSameOrigin, parseJsonBody } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

const ALLOWED_AVATARS = [
  "coder-emerald",
  "coder-sky",
  "coder-gold",
  "coder-purple",
] as const;

const patchProfileSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(2, "Nama tampilan minimal 2 karakter.")
      .max(32, "Nama tampilan maksimal 32 karakter.")
      .optional(),
    roleLabel: z
      .string()
      .trim()
      .min(1, "Julukan wajib diisi.")
      .max(36, "Julukan maksimal 36 karakter.")
      .optional(),
    avatarId: z
      .enum(ALLOWED_AVATARS, {
        error: "Pilihan avatar tidak valid.",
      })
      .optional(),
    bio: z
      .string()
      .trim()
      .max(160, "Bio maksimal 160 karakter.")
      .optional(),
  })
  .strict();

function cleanProfileText(value: string): string {
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim();
}

export async function GET(request: NextRequest) {
  const auth = await requireSession(request, prisma);
  if ("response" in auth) return auth.response;

  const profile = await prisma.playerProfile.findUniqueOrThrow({
    where: { userId: auth.session.user.id },
  });

  return apiOk({
    user: auth.session.user,
    profile: {
      displayName: profile.displayName,
      roleLabel: profile.roleLabel,
      avatarId: profile.avatarId,
      bio: profile.bio,
      totalXp: profile.totalXp,
      levelInfo: getLevelProgress(profile.totalXp),
    },
  });
}

export async function PATCH(request: NextRequest) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireSession(request, prisma);
  if ("response" in auth) return auth.response;

  const parsed = await parseJsonBody(request, patchProfileSchema, 8_192);
  if (!parsed.success) return parsed.response;

  const updateData: {
    displayName?: string;
    roleLabel?: string;
    avatarId?: string;
    bio?: string;
  } = {};

  if (parsed.data.displayName !== undefined) {
    const cleaned = cleanProfileText(parsed.data.displayName);
    if (cleaned.length < 2) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "Nama tampilan minimal 2 karakter valid.",
      );
    }
    updateData.displayName = cleaned;
  }
  if (parsed.data.roleLabel !== undefined) {
    updateData.roleLabel = cleanProfileText(parsed.data.roleLabel);
  }
  if (parsed.data.avatarId !== undefined) {
    updateData.avatarId = parsed.data.avatarId;
  }
  if (parsed.data.bio !== undefined) {
    updateData.bio = cleanProfileText(parsed.data.bio);
  }

  const updated = await prisma.playerProfile.update({
    where: { userId: auth.session.user.id },
    data: updateData,
  });

  return apiOk({
    profile: {
      displayName: updated.displayName,
      roleLabel: updated.roleLabel,
      avatarId: updated.avatarId,
      bio: updated.bio,
      totalXp: updated.totalXp,
      levelInfo: getLevelProgress(updated.totalXp),
    },
  });
}
