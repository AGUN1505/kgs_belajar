import type { NextRequest } from "next/server";
import { testCaseUpdateSchema } from "@/lib/server/admin-schemas";
import {
  deleteAdminTestCase,
  updateAdminTestCase,
} from "@/lib/server/admin-service";
import { requireAdmin } from "@/lib/server/auth";
import { ServiceHttpError } from "@/lib/server/gamification-service";
import { apiError, apiOk, assertSameOrigin, parseJsonBody } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ tcId: string }> },
) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdmin(request, prisma);
  if ("response" in auth) return auth.response;

  const parsed = await parseJsonBody(request, testCaseUpdateSchema, 32_768);
  if (!parsed.success) return parsed.response;

  const { tcId } = await context.params;

  try {
    const testCase = await updateAdminTestCase(
      prisma,
      auth.session.user.id,
      tcId,
      parsed.data,
    );
    return apiOk({ testCase });
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ tcId: string }> },
) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdmin(request, prisma);
  if ("response" in auth) return auth.response;

  const { tcId } = await context.params;

  try {
    const result = await deleteAdminTestCase(
      prisma,
      auth.session.user.id,
      tcId,
    );
    return apiOk(result);
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}
