import type { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/server/auth";
import { computeServerWorldStates } from "@/lib/server/gamification-service";
import { apiOk } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request, prisma);
  const worlds = await computeServerWorldStates(prisma, session?.user.id);
  return apiOk({ worlds });
}
