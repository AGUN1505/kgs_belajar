import { Prisma } from "@prisma/client";
import { unstable_rethrow } from "next/navigation";
import type { NextRequest } from "next/server";
import { requireSession } from "@/lib/server/auth";
import { getPlayerSummary } from "@/lib/server/gamification-service";
import { apiError, apiOk } from "@/lib/server/http";
import { logError } from "@/lib/server/logger";
import { prisma } from "@/lib/server/prisma";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireSession(request, prisma);
    if ("response" in auth) return auth.response;

    const summary = await getPlayerSummary(prisma, auth.session.user.id);
    return apiOk(summary);
  } catch (err) {
    unstable_rethrow(err);
    logError("progress_summary_failed", {
      reason: err instanceof Error ? err.name : "unknown",
      code:
        err instanceof Prisma.PrismaClientKnownRequestError
          ? err.code
          : undefined,
    });
    return apiError(
      500,
      "INTERNAL_ERROR",
      "Gagal memuat ringkasan progres. Silakan coba lagi.",
    );
  }
}
