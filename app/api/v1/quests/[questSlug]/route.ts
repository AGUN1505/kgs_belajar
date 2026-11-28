import type { NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/server/auth";
import { computeServerWorldStates } from "@/lib/server/gamification-service";
import { apiError, apiOk } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ questSlug: string }> },
) {
  const { questSlug } = await context.params;
  const session = await getSessionFromRequest(request, prisma);

  const quest = await prisma.quest.findFirst({
    where: {
      slug: questSlug,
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
          lesson: { select: { slug: true, publishStatus: true } },
        },
      },
      testCases: { orderBy: { order: "asc" } },
    },
  });

  if (!quest) {
    return apiError(404, "NOT_FOUND", "Coding Quest tidak ditemukan.");
  }

  const worldStates = await computeServerWorldStates(prisma, session?.user.id);
  const worldState = worldStates.find(
    (w) => w.slug === quest.chapter.world.slug,
  );

  if (!worldState || worldState.status === "locked") {
    return apiError(
      403,
      "FORBIDDEN",
      "Coding Quest ini berada di dunia yang masih terkunci.",
    );
  }

  const [latestDraft, passingSnapshot] = session
    ? await Promise.all([
        prisma.questSubmission.findFirst({
          where: {
            userId: session.user.id,
            questId: quest.id,
            isLatestDraft: true,
          },
          orderBy: { updatedAt: "desc" },
          select: {
            htmlCode: true,
            cssCode: true,
            passed: true,
            updatedAt: true,
          },
        }),
        prisma.questSubmission.findFirst({
          where: {
            userId: session.user.id,
            questId: quest.id,
            isPassingSnapshot: true,
            passed: true,
          },
          orderBy: { submittedAt: "desc" },
          select: {
            htmlCode: true,
            cssCode: true,
            submittedAt: true,
          },
        }),
      ])
    : [null, null];

  return apiOk({
    quest: {
      slug: quest.slug,
      lessonSlug:
        quest.chapter.lesson?.publishStatus === "PUBLISHED"
          ? quest.chapter.lesson.slug
          : null,
      worldSlug: quest.chapter.world.slug,
      worldName: quest.chapter.world.name,
      chapterOrder: quest.chapter.order,
      title: quest.title,
      summary: quest.summary,
      xpReward: quest.xpReward,
      estimatedMinutes: quest.estimatedMinutes,
      previewTheme: quest.previewTheme,
      scenarioTag: quest.scenarioTag,
      brief: quest.brief,
      starterHtml: quest.starterHtml,
      starterCss: quest.starterCss,
      criteria: JSON.parse(quest.criteriaJson) as unknown[],
      hints: JSON.parse(quest.hintsJson) as unknown[],
      testCases: quest.testCases.map((tc) => ({
        id: tc.codeId,
        title: tc.title,
        description: tc.description,
        category: tc.category,
        ...(tc.viewportWidth !== null ? { viewportWidth: tc.viewportWidth } : {}),
        rule: JSON.parse(tc.ruleJson) as Record<string, unknown>,
        failureHint: tc.failureHint,
      })),
    },
    submission: {
      latestDraft: latestDraft
        ? {
            htmlCode: latestDraft.htmlCode,
            cssCode: latestDraft.cssCode,
            passed: latestDraft.passed,
            updatedAt: latestDraft.updatedAt.toISOString(),
          }
        : null,
      passingSnapshot: passingSnapshot
        ? {
            htmlCode: passingSnapshot.htmlCode,
            cssCode: passingSnapshot.cssCode,
            submittedAt: passingSnapshot.submittedAt.toISOString(),
          }
        : null,
    },
  });
}
