import type { NextRequest } from "next/server";
import { worldPayloadSchema } from "@/lib/server/admin-schemas";
import {
  createAdminWorld,
  listAdminWorldsOverview,
} from "@/lib/server/admin-service";
import { requireAdmin } from "@/lib/server/auth";
import { ServiceHttpError } from "@/lib/server/gamification-service";
import { apiError, apiOk, assertSameOrigin, parseJsonBody } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request, prisma);
  if ("response" in auth) return auth.response;

  const worlds = await listAdminWorldsOverview(prisma);
  return apiOk({ worlds });
}

export async function POST(request: NextRequest) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireAdmin(request, prisma);
  if ("response" in auth) return auth.response;

  const parsed = await parseJsonBody(request, worldPayloadSchema, 32_768);
  if (!parsed.success) return parsed.response;

  try {
    const created = await createAdminWorld(
      prisma,
      auth.session.user.id,
      parsed.data,
    );
    return apiOk({ world: created }, { status: 201 });
  } catch (err) {
    if (err instanceof ServiceHttpError) {
      return apiError(err.status, err.code, err.message);
    }
    throw err;
  }
}
