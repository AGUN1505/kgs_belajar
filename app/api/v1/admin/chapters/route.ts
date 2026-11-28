import type { NextRequest } from "next/server";
import { chapterCreateSchema } from "@/lib/server/admin-schemas";
import { createAdminChapter } from "@/lib/server/admin-service";
import { requireAdmin } from "@/lib/server/auth";
import { ServiceHttpError } from "@/lib/server/gamification-service";
import { apiError, apiOk, assertSameOrigin, parseJsonBody } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function POST(request: NextRequest) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdmin(request, prisma);
  if ("response" in auth) return auth.response;

  const parsed = await parseJsonBody(request, chapterCreateSchema, 16_384);
  if (!parsed.success) return parsed.response;

  try {
    const created = await createAdminChapter(
      prisma,
      auth.session.user.id,
      parsed.data,
    );
    return apiOk({ chapter: created }, { status: 201 });
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}
