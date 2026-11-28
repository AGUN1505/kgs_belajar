import type { NextRequest } from "next/server";
import { z } from "zod";
import { MAX_PLAYGROUND_CODE_LENGTH } from "@/lib/sandbox";
import { requireSession } from "@/lib/server/auth";
import {
  ServiceHttpError,
  submitQuestAtomic,
} from "@/lib/server/gamification-service";
import { apiError, apiOk, assertSameOrigin, parseJsonBody } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";
import { RATE_LIMIT_QUOTAS, serverRateLimiter } from "@/lib/server/rate-limit";

const submitSchema = z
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
    allPassed: z.boolean(),
    testResults: z
      .array(
        z
          .object({
            testCaseId: z.string().trim().min(1).max(80),
            status: z.enum(["passed", "failed", "error"]),
            actualSummary: z.string().max(240),
          })
          .strict(),
      )
      .min(1, "Daftar hasil test case tidak boleh kosong.")
      .max(50),
  })
  .strict();

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ questSlug: string }> },
) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireSession(request, prisma);
  if ("response" in auth) return auth.response;

  const quota = serverRateLimiter.consume(
    `submit:${auth.session.user.id}`,
    RATE_LIMIT_QUOTAS.questSubmit.limit,
    RATE_LIMIT_QUOTAS.questSubmit.windowMs,
  );
  if (!quota.allowed) {
    return apiError(
      429,
      "RATE_LIMITED",
      "Terlalu banyak pengiriman evaluasi dalam satu menit. Tunggu sebentar.",
      undefined,
      { "Retry-After": String(quota.retryAfterSeconds) },
    );
  }

  const parsed = await parseJsonBody(request, submitSchema, 65_536);
  if (!parsed.success) return parsed.response;

  const { questSlug } = await context.params;

  try {
    const result = await submitQuestAtomic(
      prisma,
      auth.session.user.id,
      questSlug,
      parsed.data,
    );
    return apiOk(result);
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}
