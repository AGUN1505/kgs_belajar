import type { NextRequest } from "next/server";
import { z } from "zod";
import { MAX_PLAYGROUND_CODE_LENGTH } from "@/lib/sandbox";
import { requireSession } from "@/lib/server/auth";
import {
  saveQuestDraft,
  ServiceHttpError,
} from "@/lib/server/gamification-service";
import { apiError, apiOk, assertSameOrigin, parseJsonBody } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";
import { RATE_LIMIT_QUOTAS, serverRateLimiter } from "@/lib/server/rate-limit";

const draftSchema = z
  .object({
    htmlCode: z
      .string()
      .max(
        MAX_PLAYGROUND_CODE_LENGTH,
        `Kode HTML maksimal ${MAX_PLAYGROUND_CODE_LENGTH.toLocaleString("id-ID")} karakter.`,
      ),
    cssCode: z
      .string()
      .max(
        MAX_PLAYGROUND_CODE_LENGTH,
        `Kode CSS maksimal ${MAX_PLAYGROUND_CODE_LENGTH.toLocaleString("id-ID")} karakter.`,
      ),
  })
  .strict();

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ questSlug: string }> },
) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireSession(request, prisma);
  if ("response" in auth) return auth.response;

  const quota = serverRateLimiter.consume(
    `draft:${auth.session.user.id}`,
    RATE_LIMIT_QUOTAS.questDraft.limit,
    RATE_LIMIT_QUOTAS.questDraft.windowMs,
  );
  if (!quota.allowed) {
    return apiError(
      429,
      "RATE_LIMITED",
      "Terlalu sering menyimpan draft dalam waktu singkat.",
      undefined,
      { "Retry-After": String(quota.retryAfterSeconds) },
    );
  }

  const parsed = await parseJsonBody(request, draftSchema, 65_536);
  if (!parsed.success) return parsed.response;

  const { questSlug } = await context.params;

  try {
    const saved = await saveQuestDraft(
      prisma,
      auth.session.user.id,
      questSlug,
      parsed.data.htmlCode,
      parsed.data.cssCode,
    );
    return apiOk({
      draft: {
        id: saved.id,
        htmlCode: saved.htmlCode,
        cssCode: saved.cssCode,
        updatedAt: saved.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}
