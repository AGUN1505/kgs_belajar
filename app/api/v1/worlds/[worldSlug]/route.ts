import type { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/server/auth";
import { computeServerWorldStates } from "@/lib/server/gamification-service";
import { apiError, apiOk } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ worldSlug: string }> },
) {
  const { worldSlug } = await context.params;
  const session = await getSessionFromRequest(request, prisma);

  const world = await prisma.world.findFirst({
    where: { slug: worldSlug, publishStatus: "PUBLISHED" },
    include: {
      chapters: {
        where: { publishStatus: "PUBLISHED" },
        orderBy: { order: "asc" },
        include: {
          lesson: {
            select: { id: true, slug: true, title: true, publishStatus: true },
          },
          quest: {
            select: { id: true, slug: true, title: true, publishStatus: true },
          },
        },
      },
    },
  });

  if (!world) {
    return apiError(404, "NOT_FOUND", "Dunia belajar tidak ditemukan.");
  }

  const worldStates = await computeServerWorldStates(prisma, session?.user.id);
  const summary = worldStates.find((w) => w.slug === worldSlug);

  const [lessonProgressRows, questPassRows] = session
    ? await Promise.all([
        prisma.lessonProgress.findMany({
          where: { userId: session.user.id, status: "completed" },
          select: { lessonId: true },
        }),
        prisma.questSubmission.findMany({
          where: { userId: session.user.id, passed: true },
          select: { questId: true },
        }),
      ])
    : [[], []];

  const completedLessonIds = new Set(lessonProgressRows.map((l) => l.lessonId));
  const passedQuestIds = new Set(questPassRows.map((q) => q.questId));

  return apiOk({
    world: summary,
    chapters: world.chapters.map((ch) => ({
      order: ch.order,
      title: ch.title,
      topicTag: ch.topicTag,
      lessonSlug:
        ch.lesson?.publishStatus === "PUBLISHED" ? ch.lesson.slug : null,
      questSlug:
        ch.quest?.publishStatus === "PUBLISHED" ? ch.quest.slug : null,
      lessonCompleted: ch.lesson ? completedLessonIds.has(ch.lesson.id) : false,
      questCompleted: ch.quest ? passedQuestIds.has(ch.quest.id) : false,
    })),
  });
}
