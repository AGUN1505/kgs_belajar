import type { NextRequest } from "next/server";
import { z } from "zod";
import { MAX_PLAYGROUND_CODE_LENGTH } from "@/lib/sandbox";
import { requireSession } from "@/lib/server/auth";
import { mergeGuestProgressAtomic } from "@/lib/server/gamification-service";
import { apiError, apiOk, assertSameOrigin, parseJsonBody } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";
import { RATE_LIMIT_QUOTAS, serverRateLimiter } from "@/lib/server/rate-limit";

const mergeGuestSchema = z
  .object({
    completedLessonSlugs: z.array(z.string().trim().min(1).max(80)).max(50),
    completedQuestSlugs: z.array(z.string().trim().min(1).max(80)).max(50),
    drafts: z
      .array(
        z
          .object({
            questSlug: z.string().trim().min(1).max(80),
            htmlCode: z.string().max(MAX_PLAYGROUND_CODE_LENGTH),
            cssCode: z.string().max(MAX_PLAYGROUND_CODE_LENGTH),
          })
          .strict(),
      )
      .max(20)
      .optional(),
  })
  .strict();

export async function POST(request: NextRequest) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireSession(request, prisma);
  if ("response" in auth) return auth.response;

  const quota = serverRateLimiter.consume(
    `merge:${auth.session.user.id}`,
    RATE_LIMIT_QUOTAS.guestMerge.limit,
    RATE_LIMIT_QUOTAS.guestMerge.windowMs,
  );
  if (!quota.allowed) {
    return apiError(
      429,
      "RATE_LIMITED",
      "Terlalu sering mengirim permintaan sinkronisasi progres tamu.",
      undefined,
      { "Retry-After": String(quota.retryAfterSeconds) },
    );
  }

  const parsed = await parseJsonBody(request, mergeGuestSchema, 131_072);
  if (!parsed.success) return parsed.response;

  const result = await mergeGuestProgressAtomic(
    prisma,
    auth.session.user.id,
    parsed.data,
  );

  return apiOk(result);
}
