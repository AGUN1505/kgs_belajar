import type { NextRequest } from "next/server";
import { lessonUpdateSchema } from "@/lib/server/admin-schemas";
import {
  getAdminLessonById,
  updateAdminLesson,
} from "@/lib/server/admin-service";
import { requireAdmin } from "@/lib/server/auth";
import { ServiceHttpError } from "@/lib/server/gamification-service";
import { apiError, apiOk, assertSameOrigin, parseJsonBody } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(request, prisma);
  if ("response" in auth) return auth.response;

  const { id } = await context.params;

  try {
    const lesson = await getAdminLessonById(prisma, id);
    return apiOk({ lesson });
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdmin(request, prisma);
  if ("response" in auth) return auth.response;

  const parsed = await parseJsonBody(request, lessonUpdateSchema, 131_072);
  if (!parsed.success) return parsed.response;

  const { id } = await context.params;

  try {
    const lesson = await updateAdminLesson(
      prisma,
      auth.session.user.id,
      id,
      parsed.data,
    );
    return apiOk({ lesson });
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}
