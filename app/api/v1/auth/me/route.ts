import type { NextRequest } from "next/server";
import { getLevelProgress } from "@/lib/gamification";
import { getSessionFromRequest } from "@/lib/server/auth";
import { apiOk } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function GET(request: NextRequest) {
  const session = await getSessionFromRequest(request, prisma);
  if (!session) {
    return apiOk({
      authenticated: false,
      user: null,
      profile: null,
    });
  }

  const profile = await prisma.playerProfile.findUnique({
    where: { userId: session.user.id },
  });

  return apiOk({
    authenticated: true,
    user: session.user,
    profile: profile
      ? {
          displayName: profile.displayName,
          roleLabel: profile.roleLabel,
          avatarId: profile.avatarId,
          bio: profile.bio,
          totalXp: profile.totalXp,
          levelInfo: getLevelProgress(profile.totalXp),
        }
      : null,
  });
}
