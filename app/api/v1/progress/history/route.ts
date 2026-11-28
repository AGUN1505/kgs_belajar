import type { NextRequest } from "next/server";
import { requireSession } from "@/lib/server/auth";
import { apiOk } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function GET(request: NextRequest) {
  const auth = await requireSession(request, prisma);
  if ("response" in auth) return auth.response;

  const rawLimit = request.nextUrl.searchParams.get("limit");
  const parsedLimit = rawLimit ? Number.parseInt(rawLimit, 10) : 20;
  const limit = Number.isNaN(parsedLimit)
    ? 20
    : Math.min(Math.max(parsedLimit, 1), 50);

  const cursor = request.nextUrl.searchParams.get("cursor");

  const rows = await prisma.xPTransaction.findMany({
    where: { userId: auth.session.user.id },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(cursor
      ? {
          cursor: { id: cursor },
          skip: 1,
        }
      : {}),
  });

  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit).map((row) => ({
    id: row.id,
    sourceType: row.sourceType,
    sourceSlug: row.sourceSlug,
    title: row.title,
    xpDelta: row.xpAmount,
    createdAt: row.createdAt.toISOString(),
  }));

  return apiOk({
    items,
    nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null,
  });
}
