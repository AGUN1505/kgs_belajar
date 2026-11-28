import type { NextRequest } from "next/server";
import { chapterUpdateSchema } from "@/lib/server/admin-schemas";
import {
  deleteAdminChapter,
  updateAdminChapter,
} from "@/lib/server/admin-service";
import { requireAdmin } from "@/lib/server/auth";
import { ServiceHttpError } from "@/lib/server/gamification-service";
import { apiError, apiOk, assertSameOrigin, parseJsonBody } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdmin(request, prisma);
  if ("response" in auth) return auth.response;

  const parsed = await parseJsonBody(request, chapterUpdateSchema, 16_384);
  if (!parsed.success) return parsed.response;

  const { id } = await context.params;

  try {
    const updated = await updateAdminChapter(
      prisma,
      auth.session.user.id,
      id,
      parsed.data,
    );
    return apiOk({ chapter: updated });
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdmin(request, prisma);
  if ("response" in auth) return auth.response;

  const { id } = await context.params;

  try {
    const result = await deleteAdminChapter(prisma, auth.session.user.id, id);
    return apiOk(result);
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}
