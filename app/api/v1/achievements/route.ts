import type { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/server/auth";
import { listAchievementsWithProgress } from "@/lib/server/gamification-service";
import { apiOk } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request, prisma);
  const achievements = await listAchievementsWithProgress(
    prisma,
    session?.user.id,
  );
  return apiOk({ achievements });
}
