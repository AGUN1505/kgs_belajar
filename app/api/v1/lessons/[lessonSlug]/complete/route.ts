import type { NextRequest } from "next/server";
import { requireSession } from "@/lib/server/auth";
import {
  completeLessonAtomic,
  ServiceHttpError,
} from "@/lib/server/gamification-service";
import { apiError, apiOk, assertSameOrigin } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ lessonSlug: string }> },
) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireSession(request, prisma);
  if ("response" in auth) return auth.response;

  const { lessonSlug } = await context.params;

  try {
    const result = await completeLessonAtomic(
      prisma,
      auth.session.user.id,
      lessonSlug,
    );
    return apiOk(result);
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}
