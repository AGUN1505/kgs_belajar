import type { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/server/auth";
import { computeServerWorldStates } from "@/lib/server/gamification-service";
import { apiError, apiOk } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ lessonSlug: string }> },
) {
  const { lessonSlug } = await context.params;
  const session = await getSessionFromRequest(request, prisma);

  const lesson = await prisma.lesson.findFirst({
    where: {
      slug: lessonSlug,
      publishStatus: "PUBLISHED",
      chapter: {
        publishStatus: "PUBLISHED",
        world: { publishStatus: "PUBLISHED" },
      },
    },
    include: {
      chapter: {
        include: {
          world: true,
          quest: { select: { slug: true, title: true, publishStatus: true } },
        },
      },
    },
  });

  if (!lesson) {
    return apiError(404, "NOT_FOUND", "Materi Story Lesson tidak ditemukan.");
  }

  const worldStates = await computeServerWorldStates(prisma, session?.user.id);
  const worldState = worldStates.find(
    (w) => w.slug === lesson.chapter.world.slug,
  );

  if (!worldState || worldState.status === "locked") {
    return apiError(
      403,
      "FORBIDDEN",
      "Materi ini berada di dunia yang masih terkunci.",
    );
  }

  let parsedContent: Record<string, unknown> = {};
  try {
    parsedContent = JSON.parse(lesson.contentJson) as Record<string, unknown>;
  } catch {
    parsedContent = {};
  }

  const progress = session
    ? await prisma.lessonProgress.findUnique({
        where: {
          userId_lessonId: {
            userId: session.user.id,
            lessonId: lesson.id,
          },
        },
      })
    : null;

  return apiOk({
    lesson: {
      slug: lesson.slug,
      questSlug:
        lesson.chapter.quest?.publishStatus === "PUBLISHED"
          ? lesson.chapter.quest.slug
          : null,
      questTitle: lesson.chapter.quest?.title ?? null,
      worldSlug: lesson.chapter.world.slug,
      worldName: lesson.chapter.world.name,
      chapterOrder: lesson.chapter.order,
      title: lesson.title,
      estimatedMinutes: lesson.estimatedMinutes,
      xpReward: lesson.xpReward,
      ...parsedContent,
    },
    progressStatus: progress?.status ?? "not_started",
  });
}
