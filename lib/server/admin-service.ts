import { Prisma, type PrismaClient } from "@prisma/client";
import {
  lessonContentSchema,
  questTestRuleSchema,
  type ChapterCreateInput,
  type ChapterUpdateInput,
  type LessonCreateInput,
  type LessonUpdateInput,
  type QuestCreateInput,
  type QuestUpdateInput,
  type TestCaseCreateInput,
  type TestCaseUpdateInput,
  type WorldPayloadInput,
  type WorldUpdateInput,
} from "./admin-schemas";
import { ServiceHttpError } from "./gamification-service";
import { logInfo } from "./logger";

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function assertValidWorldPrerequisite(
  db: PrismaClient,
  selfSlug: string,
  prerequisiteWorldSlug: string | null | undefined,
): Promise<void> {
  if (!prerequisiteWorldSlug) {
    return;
  }

  if (prerequisiteWorldSlug === selfSlug) {
    throw new ServiceHttpError(
      400,
      "VALIDATION_ERROR",
      "Dunia tidak dapat menjadi prasyarat bagi dirinya sendiri.",
    );
  }

  const allWorlds = await db.world.findMany({
    select: { slug: true, prerequisiteWorldSlug: true },
  });
  const prereqMap = new Map(
    allWorlds.map((w) => [w.slug, w.prerequisiteWorldSlug]),
  );

  if (!prereqMap.has(prerequisiteWorldSlug)) {
    throw new ServiceHttpError(
      400,
      "VALIDATION_ERROR",
      `Dunia prasyarat "${prerequisiteWorldSlug}" tidak ditemukan.`,
    );
  }

  const visited = new Set<string>([selfSlug]);
  let cursor: string | null = prerequisiteWorldSlug;

  while (cursor) {
    if (visited.has(cursor)) {
      throw new ServiceHttpError(
        400,
        "VALIDATION_ERROR",
        "Prasyarat dunia membentuk siklus melingkar dan tidak valid.",
      );
    }
    visited.add(cursor);
    cursor = prereqMap.get(cursor) ?? null;
  }
}

async function countWorldLearnerProgress(
  db: PrismaClient,
  worldId: string,
): Promise<{ lessonProgressCount: number; questSubmissionCount: number }> {
  const [lessonProgressCount, questSubmissionCount] = await Promise.all([
    db.lessonProgress.count({
      where: { lesson: { chapter: { worldId } } },
    }),
    db.questSubmission.count({
      where: { quest: { chapter: { worldId } } },
    }),
  ]);
  return { lessonProgressCount, questSubmissionCount };
}

export async function listAdminWorldsOverview(db: PrismaClient) {
  const worlds = await db.world.findMany({
    orderBy: { order: "asc" },
    include: {
      chapters: {
        orderBy: { order: "asc" },
        include: {
          lesson: {
            select: {
              id: true,
              slug: true,
              title: true,
              estimatedMinutes: true,
              xpReward: true,
              publishStatus: true,
              updatedAt: true,
              _count: { select: { progress: true } },
            },
          },
          quest: {
            select: {
              id: true,
              slug: true,
              title: true,
              xpReward: true,
              publishStatus: true,
              updatedAt: true,
              _count: { select: { testCases: true, submissions: true } },
            },
          },
        },
      },
    },
  });

  return worlds.map((world) => ({
    id: world.id,
    slug: world.slug,
    order: world.order,
    name: world.name,
    subtitle: world.subtitle,
    focusSummary: world.focusSummary,
    learningOutcome: world.learningOutcome,
    topics: safeJsonParse<string[]>(world.topicsJson, []),
    xpTotal: world.xpTotal,
    landingStatus: world.landingStatus,
    prerequisiteWorldSlug: world.prerequisiteWorldSlug,
    prerequisiteText: world.prerequisiteText,
    accentTone: world.accentTone,
    artworkSrc: world.artworkSrc,
    artworkAlt: world.artworkAlt,
    mapCoordinate: safeJsonParse<{ x: number; y: number }>(
      world.mapCoordinateJson,
      { x: 50, y: 50 },
    ),
    publishStatus: world.publishStatus,
    updatedAt: world.updatedAt.toISOString(),
    chapters: world.chapters.map((ch) => ({
      id: ch.id,
      worldId: ch.worldId,
      order: ch.order,
      title: ch.title,
      topicTag: ch.topicTag,
      publishStatus: ch.publishStatus,
      lesson: ch.lesson
        ? {
            id: ch.lesson.id,
            slug: ch.lesson.slug,
            title: ch.lesson.title,
            estimatedMinutes: ch.lesson.estimatedMinutes,
            xpReward: ch.lesson.xpReward,
            publishStatus: ch.lesson.publishStatus,
            progressCount: ch.lesson._count.progress,
            updatedAt: ch.lesson.updatedAt.toISOString(),
          }
        : null,
      quest: ch.quest
        ? {
            id: ch.quest.id,
            slug: ch.quest.slug,
            title: ch.quest.title,
            xpReward: ch.quest.xpReward,
            publishStatus: ch.quest.publishStatus,
            testCaseCount: ch.quest._count.testCases,
            submissionCount: ch.quest._count.submissions,
            updatedAt: ch.quest.updatedAt.toISOString(),
          }
        : null,
    })),
  }));
}

export async function createAdminWorld(
  db: PrismaClient,
  adminUserId: string,
  input: WorldPayloadInput,
) {
  await assertValidWorldPrerequisite(
    db,
    input.slug,
    input.prerequisiteWorldSlug,
  );

  try {
    const created = await db.world.create({
      data: {
        slug: input.slug,
        order: input.order,
        name: input.name,
        subtitle: input.subtitle,
        focusSummary: input.focusSummary,
        learningOutcome: input.learningOutcome,
        topicsJson: JSON.stringify(input.topics),
        xpTotal: input.xpTotal,
        landingStatus: input.landingStatus,
        prerequisiteWorldSlug: input.prerequisiteWorldSlug,
        prerequisiteText: input.prerequisiteText,
        accentTone: input.accentTone,
        artworkSrc: input.artworkSrc,
        artworkAlt: input.artworkAlt,
        mapCoordinateJson: JSON.stringify(input.mapCoordinate),
        publishStatus: input.publishStatus,
      },
    });
    logInfo("admin_world_created", { adminUserId, worldId: created.id, slug: created.slug });
    return created;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ServiceHttpError(
        409,
        "CONFLICT",
        "Slug atau nomor urutan dunia sudah digunakan oleh dunia lain.",
      );
    }
    throw err;
  }
}

export async function updateAdminWorld(
  db: PrismaClient,
  adminUserId: string,
  worldId: string,
  input: WorldUpdateInput,
) {
  const existing = await db.world.findUnique({
    where: { id: worldId },
  });
  if (!existing) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Dunia belajar tidak ditemukan.");
  }

  const nextSlug = input.slug ?? existing.slug;
  if (input.slug !== undefined && input.slug !== existing.slug) {
    const counts = await countWorldLearnerProgress(db, worldId);
    if (counts.lessonProgressCount > 0 || counts.questSubmissionCount > 0) {
      throw new ServiceHttpError(
        409,
        "CONFLICT",
        "Slug dunia tidak dapat diubah karena sudah memiliki progres atau submission pengguna.",
      );
    }
  }

  if (input.prerequisiteWorldSlug !== undefined || input.slug !== undefined) {
    const targetPrereq =
      input.prerequisiteWorldSlug !== undefined
        ? input.prerequisiteWorldSlug
        : existing.prerequisiteWorldSlug;
    await assertValidWorldPrerequisite(db, nextSlug, targetPrereq);
  }

  try {
    const updated = await db.$transaction(async (tx) => {
      if (input.slug !== undefined && input.slug !== existing.slug) {
        await tx.world.updateMany({
          where: { prerequisiteWorldSlug: existing.slug },
          data: { prerequisiteWorldSlug: input.slug },
        });
      }

      return tx.world.update({
        where: { id: worldId },
        data: {
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
          ...(input.order !== undefined ? { order: input.order } : {}),
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.subtitle !== undefined ? { subtitle: input.subtitle } : {}),
          ...(input.focusSummary !== undefined ? { focusSummary: input.focusSummary } : {}),
          ...(input.learningOutcome !== undefined ? { learningOutcome: input.learningOutcome } : {}),
          ...(input.topics !== undefined ? { topicsJson: JSON.stringify(input.topics) } : {}),
          ...(input.xpTotal !== undefined ? { xpTotal: input.xpTotal } : {}),
          ...(input.landingStatus !== undefined ? { landingStatus: input.landingStatus } : {}),
          ...(input.prerequisiteWorldSlug !== undefined
            ? { prerequisiteWorldSlug: input.prerequisiteWorldSlug }
            : {}),
          ...(input.prerequisiteText !== undefined
            ? { prerequisiteText: input.prerequisiteText }
            : {}),
          ...(input.accentTone !== undefined ? { accentTone: input.accentTone } : {}),
          ...(input.artworkSrc !== undefined ? { artworkSrc: input.artworkSrc } : {}),
          ...(input.artworkAlt !== undefined ? { artworkAlt: input.artworkAlt } : {}),
          ...(input.mapCoordinate !== undefined
            ? { mapCoordinateJson: JSON.stringify(input.mapCoordinate) }
            : {}),
          ...(input.publishStatus !== undefined ? { publishStatus: input.publishStatus } : {}),
        },
      });
    });

    logInfo("admin_world_updated", { adminUserId, worldId, slug: updated.slug });
    return updated;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ServiceHttpError(
        409,
        "CONFLICT",
        "Slug atau nomor urutan dunia bertabrakan dengan dunia lain.",
      );
    }
    throw err;
  }
}

export async function createAdminChapter(
  db: PrismaClient,
  adminUserId: string,
  input: ChapterCreateInput,
) {
  const world = await db.world.findUnique({ where: { id: input.worldId } });
  if (!world) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Dunia tujuan tidak ditemukan.");
  }

  try {
    const created = await db.chapter.create({
      data: {
        worldId: input.worldId,
        order: input.order,
        title: input.title,
        topicTag: input.topicTag,
        publishStatus: input.publishStatus,
      },
    });
    logInfo("admin_chapter_created", { adminUserId, chapterId: created.id, worldId: input.worldId });
    return created;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ServiceHttpError(
        409,
        "CONFLICT",
        "Nomor urutan chapter pada dunia ini sudah dipakai.",
      );
    }
    throw err;
  }
}

export async function updateAdminChapter(
  db: PrismaClient,
  adminUserId: string,
  chapterId: string,
  input: ChapterUpdateInput,
) {
  const existing = await db.chapter.findUnique({ where: { id: chapterId } });
  if (!existing) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Chapter tidak ditemukan.");
  }

  try {
    const updated = await db.chapter.update({
      where: { id: chapterId },
      data: {
        ...(input.order !== undefined ? { order: input.order } : {}),
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.topicTag !== undefined ? { topicTag: input.topicTag } : {}),
        ...(input.publishStatus !== undefined ? { publishStatus: input.publishStatus } : {}),
      },
    });
    logInfo("admin_chapter_updated", { adminUserId, chapterId });
    return updated;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ServiceHttpError(
        409,
        "CONFLICT",
        "Nomor urutan chapter bentrok dengan chapter lain di dunia yang sama.",
      );
    }
    throw err;
  }
}

export async function deleteAdminChapter(
  db: PrismaClient,
  adminUserId: string,
  chapterId: string,
) {
  const chapter = await db.chapter.findUnique({
    where: { id: chapterId },
    include: {
      lesson: { select: { id: true, _count: { select: { progress: true } } } },
      quest: { select: { id: true, _count: { select: { submissions: true } } } },
    },
  });

  if (!chapter) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Chapter tidak ditemukan.");
  }

  const lessonProgressCount = chapter.lesson?._count.progress ?? 0;
  const questSubmissionCount = chapter.quest?._count.submissions ?? 0;

  if (lessonProgressCount > 0 || questSubmissionCount > 0) {
    throw new ServiceHttpError(
      409,
      "CONFLICT",
      "Chapter tidak dapat dihapus karena sudah memiliki riwayat progres atau submission pengguna. Ubah statusnya ke DRAFT bila ingin menyembunyikannya.",
    );
  }

  await db.$transaction(async (tx) => {
    if (chapter.lesson) {
      await tx.lesson.delete({ where: { id: chapter.lesson.id } });
    }
    if (chapter.quest) {
      await tx.quest.delete({ where: { id: chapter.quest.id } });
    }
    await tx.chapter.delete({ where: { id: chapterId } });
  });

  logInfo("admin_chapter_deleted", { adminUserId, chapterId });
  return { deleted: true, chapterId };
}

export async function getAdminLessonById(db: PrismaClient, lessonId: string) {
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: {
      chapter: {
        include: {
          world: { select: { id: true, slug: true, name: true } },
          quest: { select: { id: true, slug: true, title: true } },
        },
      },
      _count: { select: { progress: true } },
    },
  });

  if (!lesson) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Story Lesson tidak ditemukan.");
  }

  return {
    id: lesson.id,
    chapterId: lesson.chapterId,
    slug: lesson.slug,
    title: lesson.title,
    estimatedMinutes: lesson.estimatedMinutes,
    xpReward: lesson.xpReward,
    publishStatus: lesson.publishStatus,
    progressCount: lesson._count.progress,
    updatedAt: lesson.updatedAt.toISOString(),
    world: lesson.chapter.world,
    chapterOrder: lesson.chapter.order,
    quest: lesson.chapter.quest,
    content: safeJsonParse<Record<string, unknown>>(lesson.contentJson, {}),
  };
}

export async function createAdminLesson(
  db: PrismaClient,
  adminUserId: string,
  input: LessonCreateInput,
) {
  const chapter = await db.chapter.findUnique({
    where: { id: input.chapterId },
    include: { lesson: { select: { id: true } } },
  });
  if (!chapter) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Chapter tujuan tidak ditemukan.");
  }
  if (chapter.lesson) {
    throw new ServiceHttpError(
      409,
      "CONFLICT",
      "Chapter ini sudah memiliki Story Lesson. Silakan sunting lesson yang ada.",
    );
  }

  try {
    const created = await db.lesson.create({
      data: {
        chapterId: input.chapterId,
        slug: input.slug,
        title: input.title,
        estimatedMinutes: input.estimatedMinutes,
        xpReward: input.xpReward,
        contentJson: JSON.stringify(input.content),
        publishStatus: input.publishStatus,
      },
    });
    logInfo("admin_lesson_created", { adminUserId, lessonId: created.id, slug: created.slug });
    return getAdminLessonById(db, created.id);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ServiceHttpError(
        409,
        "CONFLICT",
        "Slug lesson sudah digunakan oleh materi lain.",
      );
    }
    throw err;
  }
}

export async function updateAdminLesson(
  db: PrismaClient,
  adminUserId: string,
  lessonId: string,
  input: LessonUpdateInput,
) {
  const existing = await db.lesson.findUnique({
    where: { id: lessonId },
    include: { _count: { select: { progress: true } } },
  });
  if (!existing) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Story Lesson tidak ditemukan.");
  }

  if (
    input.slug !== undefined &&
    input.slug !== existing.slug &&
    existing._count.progress > 0
  ) {
    throw new ServiceHttpError(
      409,
      "CONFLICT",
      "Slug materi tidak dapat diubah karena sudah diselesaikan oleh pengguna.",
    );
  }

  const nextStatus = input.publishStatus ?? existing.publishStatus;
  if (nextStatus === "PUBLISHED" && input.content === undefined) {
    const existingParsed = safeJsonParse<unknown>(existing.contentJson, {});
    const valid = lessonContentSchema.safeParse(existingParsed);
    if (!valid.success) {
      throw new ServiceHttpError(
        400,
        "VALIDATION_ERROR",
        valid.error.issues[0]?.message ?? "Konten lesson belum lengkap untuk dipublikasikan.",
      );
    }
  }

  try {
    await db.lesson.update({
      where: { id: lessonId },
      data: {
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.estimatedMinutes !== undefined
          ? { estimatedMinutes: input.estimatedMinutes }
          : {}),
        ...(input.xpReward !== undefined ? { xpReward: input.xpReward } : {}),
        ...(input.content !== undefined
          ? { contentJson: JSON.stringify(input.content) }
          : {}),
        ...(input.publishStatus !== undefined
          ? { publishStatus: input.publishStatus }
          : {}),
      },
    });
    logInfo("admin_lesson_updated", { adminUserId, lessonId });
    return getAdminLessonById(db, lessonId);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ServiceHttpError(
        409,
        "CONFLICT",
        "Slug lesson sudah digunakan oleh materi lain.",
      );
    }
    throw err;
  }
}

export async function getAdminQuestById(db: PrismaClient, questId: string) {
  const quest = await db.quest.findUnique({
    where: { id: questId },
    include: {
      chapter: {
        include: {
          world: { select: { id: true, slug: true, name: true } },
          lesson: { select: { id: true, slug: true, title: true } },
        },
      },
      testCases: { orderBy: { order: "asc" } },
      _count: { select: { submissions: true } },
    },
  });

  if (!quest) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Coding Quest tidak ditemukan.");
  }

  return {
    id: quest.id,
    chapterId: quest.chapterId,
    slug: quest.slug,
    title: quest.title,
    summary: quest.summary,
    xpReward: quest.xpReward,
    estimatedMinutes: quest.estimatedMinutes,
    previewTheme: quest.previewTheme,
    scenarioTag: quest.scenarioTag,
    brief: quest.brief,
    starterHtml: quest.starterHtml,
    starterCss: quest.starterCss,
    criteria: safeJsonParse<Array<{ id: string; label: string; detail: string }>>(
      quest.criteriaJson,
      [],
    ),
    hints: safeJsonParse<string[]>(quest.hintsJson, []),
    publishStatus: quest.publishStatus,
    submissionCount: quest._count.submissions,
    updatedAt: quest.updatedAt.toISOString(),
    world: quest.chapter.world,
    chapterOrder: quest.chapter.order,
    lesson: quest.chapter.lesson,
    testCases: quest.testCases.map((tc) => ({
      id: tc.id,
      codeId: tc.codeId,
      order: tc.order,
      title: tc.title,
      description: tc.description,
      category: tc.category,
      viewportWidth: tc.viewportWidth,
      rule: safeJsonParse<Record<string, unknown>>(tc.ruleJson, {}),
      failureHint: tc.failureHint,
    })),
  };
}

export async function createAdminQuest(
  db: PrismaClient,
  adminUserId: string,
  input: QuestCreateInput,
) {
  const chapter = await db.chapter.findUnique({
    where: { id: input.chapterId },
    include: { quest: { select: { id: true } } },
  });
  if (!chapter) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Chapter tujuan tidak ditemukan.");
  }
  if (chapter.quest) {
    throw new ServiceHttpError(
      409,
      "CONFLICT",
      "Chapter ini sudah memiliki Coding Quest. Silakan sunting quest yang ada.",
    );
  }

  try {
    const created = await db.quest.create({
      data: {
        chapterId: input.chapterId,
        slug: input.slug,
        title: input.title,
        summary: input.summary,
        xpReward: input.xpReward,
        estimatedMinutes: input.estimatedMinutes,
        previewTheme: input.previewTheme,
        scenarioTag: input.scenarioTag,
        brief: input.brief,
        starterHtml: input.starterHtml,
        starterCss: input.starterCss,
        criteriaJson: JSON.stringify(input.criteria),
        hintsJson: JSON.stringify(input.hints),
        // Quest baru selalu mulai sebagai DRAFT hingga memiliki >= 1 test case valid
        publishStatus: "DRAFT",
      },
    });
    logInfo("admin_quest_created", { adminUserId, questId: created.id, slug: created.slug });
    return getAdminQuestById(db, created.id);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ServiceHttpError(
        409,
        "CONFLICT",
        "Slug quest sudah digunakan oleh quest lain.",
      );
    }
    throw err;
  }
}

export async function updateAdminQuest(
  db: PrismaClient,
  adminUserId: string,
  questId: string,
  input: QuestUpdateInput,
) {
  const existing = await db.quest.findUnique({
    where: { id: questId },
    include: {
      testCases: true,
      _count: { select: { submissions: true } },
    },
  });

  if (!existing) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Coding Quest tidak ditemukan.");
  }

  if (
    input.slug !== undefined &&
    input.slug !== existing.slug &&
    existing._count.submissions > 0
  ) {
    throw new ServiceHttpError(
      409,
      "CONFLICT",
      "Slug quest tidak dapat diubah karena sudah memiliki riwayat submission pengguna.",
    );
  }

  if (input.publishStatus === "PUBLISHED" && existing.testCases.length === 0) {
    throw new ServiceHttpError(
      400,
      "VALIDATION_ERROR",
      "Quest belum dapat dipublikasikan karena belum memiliki minimal 1 test case evaluasi.",
    );
  }

  try {
    await db.quest.update({
      where: { id: questId },
      data: {
        ...(input.slug !== undefined ? { slug: input.slug } : {}),
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.summary !== undefined ? { summary: input.summary } : {}),
        ...(input.xpReward !== undefined ? { xpReward: input.xpReward } : {}),
        ...(input.estimatedMinutes !== undefined
          ? { estimatedMinutes: input.estimatedMinutes }
          : {}),
        ...(input.previewTheme !== undefined
          ? { previewTheme: input.previewTheme }
          : {}),
        ...(input.scenarioTag !== undefined
          ? { scenarioTag: input.scenarioTag }
          : {}),
        ...(input.brief !== undefined ? { brief: input.brief } : {}),
        ...(input.starterHtml !== undefined
          ? { starterHtml: input.starterHtml }
          : {}),
        ...(input.starterCss !== undefined
          ? { starterCss: input.starterCss }
          : {}),
        ...(input.criteria !== undefined
          ? { criteriaJson: JSON.stringify(input.criteria) }
          : {}),
        ...(input.hints !== undefined
          ? { hintsJson: JSON.stringify(input.hints) }
          : {}),
        ...(input.publishStatus !== undefined
          ? { publishStatus: input.publishStatus }
          : {}),
      },
    });
    logInfo("admin_quest_updated", { adminUserId, questId });
    return getAdminQuestById(db, questId);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ServiceHttpError(
        409,
        "CONFLICT",
        "Slug quest sudah digunakan oleh quest lain.",
      );
    }
    throw err;
  }
}

export async function setQuestPublishStatus(
  db: PrismaClient,
  adminUserId: string,
  questId: string,
  publishStatus: "DRAFT" | "PUBLISHED",
) {
  const quest = await db.quest.findUnique({
    where: { id: questId },
    include: {
      chapter: { select: { id: true } },
      testCases: true,
    },
  });

  if (!quest) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Coding Quest tidak ditemukan.");
  }

  if (publishStatus === "PUBLISHED") {
    if (!quest.chapter) {
      throw new ServiceHttpError(
        400,
        "VALIDATION_ERROR",
        "Quest tidak terhubung ke chapter yang valid.",
      );
    }
    if (quest.testCases.length === 0) {
      throw new ServiceHttpError(
        400,
        "VALIDATION_ERROR",
        "Quest wajib memiliki minimal 1 test case valid sebelum dipublikasikan.",
      );
    }
    for (const tc of quest.testCases) {
      const ruleParsed = questTestRuleSchema.safeParse(
        safeJsonParse<unknown>(tc.ruleJson, {}),
      );
      if (!ruleParsed.success) {
        throw new ServiceHttpError(
          400,
          "VALIDATION_ERROR",
          `Test case "${tc.codeId}" memiliki rule evaluasi tidak valid.`,
        );
      }
    }
  }

  await db.quest.update({
    where: { id: questId },
    data: { publishStatus },
  });

  logInfo("admin_quest_publish_toggled", { adminUserId, questId, publishStatus });
  return getAdminQuestById(db, questId);
}

export async function createAdminTestCase(
  db: PrismaClient,
  adminUserId: string,
  questId: string,
  input: TestCaseCreateInput,
) {
  const quest = await db.quest.findUnique({ where: { id: questId } });
  if (!quest) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Coding Quest tidak ditemukan.");
  }

  try {
    const created = await db.questTestCase.create({
      data: {
        questId,
        codeId: input.codeId,
        order: input.order,
        title: input.title,
        description: input.description,
        category: input.category,
        viewportWidth: input.viewportWidth ?? null,
        ruleJson: JSON.stringify(input.rule),
        failureHint: input.failureHint,
      },
    });
    logInfo("admin_testcase_created", { adminUserId, questId, testCaseId: created.id });
    return {
      id: created.id,
      codeId: created.codeId,
      order: created.order,
      title: created.title,
      description: created.description,
      category: created.category,
      viewportWidth: created.viewportWidth,
      rule: safeJsonParse<Record<string, unknown>>(created.ruleJson, {}),
      failureHint: created.failureHint,
    };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ServiceHttpError(
        409,
        "CONFLICT",
        "Kode ID test case sudah ada pada quest ini.",
      );
    }
    throw err;
  }
}

export async function updateAdminTestCase(
  db: PrismaClient,
  adminUserId: string,
  testCaseId: string,
  input: TestCaseUpdateInput,
) {
  const existing = await db.questTestCase.findUnique({
    where: { id: testCaseId },
  });
  if (!existing) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Test case tidak ditemukan.");
  }

  try {
    const updated = await db.questTestCase.update({
      where: { id: testCaseId },
      data: {
        ...(input.codeId !== undefined ? { codeId: input.codeId } : {}),
        ...(input.order !== undefined ? { order: input.order } : {}),
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.viewportWidth !== undefined
          ? { viewportWidth: input.viewportWidth ?? null }
          : {}),
        ...(input.rule !== undefined ? { ruleJson: JSON.stringify(input.rule) } : {}),
        ...(input.failureHint !== undefined ? { failureHint: input.failureHint } : {}),
      },
    });
    logInfo("admin_testcase_updated", { adminUserId, testCaseId });
    return {
      id: updated.id,
      codeId: updated.codeId,
      order: updated.order,
      title: updated.title,
      description: updated.description,
      category: updated.category,
      viewportWidth: updated.viewportWidth,
      rule: safeJsonParse<Record<string, unknown>>(updated.ruleJson, {}),
      failureHint: updated.failureHint,
    };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ServiceHttpError(
        409,
        "CONFLICT",
        "Kode ID test case bentrok dengan test case lain di quest ini.",
      );
    }
    throw err;
  }
}

export async function deleteAdminTestCase(
  db: PrismaClient,
  adminUserId: string,
  testCaseId: string,
) {
  const tc = await db.questTestCase.findUnique({
    where: { id: testCaseId },
    include: {
      quest: {
        select: {
          id: true,
          publishStatus: true,
          _count: { select: { testCases: true } },
        },
      },
    },
  });

  if (!tc) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Test case tidak ditemukan.");
  }

  if (tc.quest.publishStatus === "PUBLISHED" && tc.quest._count.testCases <= 1) {
    throw new ServiceHttpError(
      409,
      "CONFLICT",
      "Quest yang sedang dipublikasikan wajib memiliki minimal 1 test case evaluasi.",
    );
  }

  await db.questTestCase.delete({ where: { id: testCaseId } });
  logInfo("admin_testcase_deleted", { adminUserId, testCaseId, questId: tc.quest.id });
  return { deleted: true, testCaseId };
}
