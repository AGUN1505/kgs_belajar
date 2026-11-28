import type { NextRequest } from "next/server";
import { requireSession } from "@/lib/server/auth";
import { getPlayerSummary } from "@/lib/server/gamification-service";
import { apiOk } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function GET(request: NextRequest) {
  const auth = await requireSession(request, prisma);
  if ("response" in auth) return auth.response;

  const summary = await getPlayerSummary(prisma, auth.session.user.id);
  return apiOk(summary);
}
