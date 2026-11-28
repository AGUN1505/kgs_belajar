import type { NextRequest } from "next/server";
import { questUpdateSchema } from "@/lib/server/admin-schemas";
import {
  getAdminQuestById,
  updateAdminQuest,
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
    const quest = await getAdminQuestById(prisma, id);
    return apiOk({ quest });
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

  const parsed = await parseJsonBody(request, questUpdateSchema, 131_072);
  if (!parsed.success) return parsed.response;

  const { id } = await context.params;

  try {
    const quest = await updateAdminQuest(
      prisma,
      auth.session.user.id,
      id,
      parsed.data,
    );
    return apiOk({ quest });
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}
