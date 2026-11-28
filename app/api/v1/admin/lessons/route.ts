import type { NextRequest } from "next/server";
import { lessonCreateSchema } from "@/lib/server/admin-schemas";
import { createAdminLesson } from "@/lib/server/admin-service";
import { requireAdmin } from "@/lib/server/auth";
import { ServiceHttpError } from "@/lib/server/gamification-service";
import { apiError, apiOk, assertSameOrigin, parseJsonBody } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function POST(request: NextRequest) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdmin(request, prisma);
  if ("response" in auth) return auth.response;

  const parsed = await parseJsonBody(request, lessonCreateSchema, 131_072);
  if (!parsed.success) return parsed.response;

  try {
    const lesson = await createAdminLesson(
      prisma,
      auth.session.user.id,
      parsed.data,
    );
    return apiOk({ lesson }, { status: 201 });
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}
