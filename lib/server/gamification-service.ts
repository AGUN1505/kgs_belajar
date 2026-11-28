import { Prisma, type PrismaClient } from "@prisma/client";
import { getLevelProgress } from "@/lib/gamification";
import { MAX_PLAYGROUND_CODE_LENGTH, sanitizeEvaluatorInputs } from "@/lib/sandbox";
import { logWarn } from "./logger";

export class ServiceHttpError extends Error {
  status: number;
  code:
    | "VALIDATION_ERROR"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "CONFLICT";

  constructor(
    status: number,
    code: "VALIDATION_ERROR" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT",
    message: string,
  ) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export interface ServerUnlockedAchievement {
  id: string;
  code: string;
  slug: string;
  title: string;
  xpBonus: number;
  tone: string;
  iconName: string;
}

export interface ServerWorldSummary {
  slug: string;
  order: number;
  name: string;
  subtitle: string;
  focusSummary: string;
  learningOutcome: string;
  topics: string[];
  chapterCount: number;
  xpTotal: number;
  landingStatus: string;
  prerequisiteWorldSlug: string | null;
  prerequisiteText: string;
  accentTone: string;
  artworkSrc: string;
  artworkAlt: string;
  mapCoordinate: { x: number; y: number };
  status: "completed" | "in_progress" | "available" | "locked";
  completedChapters: number;
}

export interface QuestSubmitTestResultInput {
  testCaseId: string;
  status: "passed" | "failed" | "error";
  actualSummary: string;
}

type DbClient = PrismaClient | Prisma.TransactionClient;

interface WorldStateProgressSets {
  completedLessonIds: Set<string>;
  passedQuestIds: Set<string>;
  inProgressQuestSlugs: Set<string>;
}

function buildUserProgressSets(
  lessonRows: ReadonlyArray<{ lessonId: string; lesson: { slug: string } }>,
  submissionRows: ReadonlyArray<{
    questId: string;
    passed: boolean;
    quest: { slug: string };
  }>,
) {
  const completedLessonIds = new Set(lessonRows.map((r) => r.lessonId));
  const completedLessonSlugs = new Set(lessonRows.map((r) => r.lesson.slug));
  const passedQuestIds = new Set(
    submissionRows.filter((r) => r.passed).map((r) => r.questId),
  );
  const passedQuestSlugs = new Set(
    submissionRows.filter((r) => r.passed).map((r) => r.quest.slug),
  );
  const inProgressQuestSlugs = new Set(
    submissionRows
      .filter((r) => !r.passed && !passedQuestIds.has(r.questId))
      .map((r) => r.quest.slug),
  );

  return {
    completedLessonIds,
    completedLessonSlugs,
    passedQuestIds,
    passedQuestSlugs,
    inProgressQuestSlugs,
  };
}

async function fetchPublishedWorldsForState(db: DbClient) {
  return db.world.findMany({
    where: { publishStatus: "PUBLISHED" },
    orderBy: { order: "asc" },
    include: {
      chapters: {
        where: { publishStatus: "PUBLISHED" },
        orderBy: { order: "asc" },
        include: {
          lesson: {
            select: { id: true, slug: true, publishStatus: true },
          },
          quest: {
            select: { id: true, slug: true, publishStatus: true },
          },
        },
      },
    },
  });
}

type PublishedWorldForState = Awaited<
  ReturnType<typeof fetchPublishedWorldsForState>
>[number];

async function getCompletedSlugsForUser(db: DbClient, userId?: string) {
  if (!userId) {
    return {
      completedLessonIds: new Set<string>(),
      completedLessonSlugs: new Set<string>(),
      passedQuestIds: new Set<string>(),
      passedQuestSlugs: new Set<string>(),
      inProgressQuestSlugs: new Set<string>(),
    };
  }

  const [lessonRows, submissionRows] = await Promise.all([
    db.lessonProgress.findMany({
      where: { userId, status: "completed" },
      select: {
        lessonId: true,
        lesson: { select: { slug: true } },
      },
    }),
    db.questSubmission.findMany({
      where: { userId },
      select: {
        questId: true,
        passed: true,
        quest: { select: { slug: true } },
      },
    }),
  ]);

  return buildUserProgressSets(lessonRows, submissionRows);
}

/**
 * Menghitung status progres seluruh dunia dari daftar world & himpunan progres pengguna tanpa query berulang.
 */
function buildServerWorldStates(
  worlds: readonly PublishedWorldForState[],
  progress: WorldStateProgressSets,
): ServerWorldSummary[] {
  const publishedQuestIdsByWorldSlug = new Map<string, string[]>();
  for (const w of worlds) {
    const qIds = w.chapters
      .filter((c) => c.quest && c.quest.publishStatus === "PUBLISHED")
      .map((c) => c.quest!.id);
    publishedQuestIdsByWorldSlug.set(w.slug, qIds);
  }

  return worlds.map((w) => {
    let topics: string[] = [];
    let mapCoordinate = { x: 50, y: 50 };
    try {
      topics = JSON.parse(w.topicsJson) as string[];
    } catch {
      topics = [];
    }
    try {
      mapCoordinate = JSON.parse(w.mapCoordinateJson) as { x: number; y: number };
    } catch {
      mapCoordinate = { x: 50, y: 50 };
    }

    const totalPublished = w.chapters.length;
    const completedChapters = w.chapters.filter((ch) => {
      if (ch.quest && ch.quest.publishStatus === "PUBLISHED") {
        return progress.passedQuestIds.has(ch.quest.id);
      }
      if (ch.lesson && ch.lesson.publishStatus === "PUBLISHED") {
        return progress.completedLessonIds.has(ch.lesson.id);
      }
      return false;
    }).length;

    let status: ServerWorldSummary["status"] = "available";
    if (w.landingStatus === "coming_soon") {
      status = "locked";
    } else if (w.prerequisiteWorldSlug) {
      const prereqQuestIds =
        publishedQuestIdsByWorldSlug.get(w.prerequisiteWorldSlug) ?? [];
      const prereqSatisfied =
        prereqQuestIds.length > 0 &&
        prereqQuestIds.every((id) => progress.passedQuestIds.has(id));
      if (!prereqSatisfied) {
        status = "locked";
      }
    }

    if (status !== "locked") {
      const hasStartedLesson = w.chapters.some(
        (ch) => ch.lesson && progress.completedLessonIds.has(ch.lesson.id),
      );
      const hasStartedQuest = w.chapters.some(
        (ch) =>
          ch.quest &&
          progress.inProgressQuestSlugs.has(ch.quest.slug),
      );
      if (totalPublished > 0 && completedChapters >= totalPublished) {
        status = "completed";
      } else if (completedChapters > 0 || hasStartedLesson || hasStartedQuest) {
        status = "in_progress";
      } else {
        status = "available";
      }
    }

    return {
      slug: w.slug,
      order: w.order,
      name: w.name,
      subtitle: w.subtitle,
      focusSummary: w.focusSummary,
      learningOutcome: w.learningOutcome,
      topics,
      chapterCount: w.chapters.length || 0,
      xpTotal: w.xpTotal,
      landingStatus: w.landingStatus,
      prerequisiteWorldSlug: w.prerequisiteWorldSlug,
      prerequisiteText: w.prerequisiteText,
      accentTone: w.accentTone,
      artworkSrc: w.artworkSrc,
      artworkAlt: w.artworkAlt,
      mapCoordinate,
      status,
      completedChapters,
    };
  });
}

export async function computeServerWorldStates(
  db: DbClient,
  userId?: string,
): Promise<ServerWorldSummary[]> {
  const [worlds, progress] = await Promise.all([
    fetchPublishedWorldsForState(db),
    getCompletedSlugsForUser(db, userId),
  ]);

  return buildServerWorldStates(worlds, progress);
}

async function isWorldUnlockedForUser(
  db: DbClient,
  userId: string | undefined,
  worldSlug: string,
): Promise<boolean> {
  const worlds = await computeServerWorldStates(db, userId);
  const found = worlds.find((w) => w.slug === worldSlug);
  return Boolean(found && found.status !== "locked");
}

async function syncAndUnlockAchievementsTx(
  tx: Prisma.TransactionClient,
  userId: string,
): Promise<{
  newlyUnlocked: ServerUnlockedAchievement[];
  bonusXp: number;
}> {
  const [achievements, existingUnlocked, passedSubmissions, worlds] =
    await Promise.all([
      tx.achievement.findMany({
        where: { publishStatus: "PUBLISHED" },
      }),
      tx.userAchievement.findMany({
        where: { userId },
        select: { achievementId: true },
      }),
      tx.questSubmission.findMany({
        where: { userId, passed: true },
        select: {
          questId: true,
          quest: {
            select: {
              slug: true,
              chapter: {
                select: {
                  world: { select: { slug: true } },
                },
              },
            },
          },
        },
      }),
      tx.world.findMany({
        where: { publishStatus: "PUBLISHED" },
        include: {
          chapters: {
            where: { publishStatus: "PUBLISHED" },
            include: { quest: { select: { id: true, publishStatus: true } } },
          },
        },
      }),
    ]);

  const unlockedIdSet = new Set(existingUnlocked.map((u) => u.achievementId));
  const passedQuestSlugs = new Set<string>();
  const passedQuestIdsByWorld = new Map<string, Set<string>>();

  for (const sub of passedSubmissions) {
    passedQuestSlugs.add(sub.quest.slug);
    const wSlug = sub.quest.chapter.world.slug;
    let bucket = passedQuestIdsByWorld.get(wSlug);
    if (!bucket) {
      bucket = new Set<string>();
      passedQuestIdsByWorld.set(wSlug, bucket);
    }
    bucket.add(sub.questId);
  }

  const worldBySlug = new Map(worlds.map((w) => [w.slug, w]));

  const newlyUnlocked: ServerUnlockedAchievement[] = [];
  let bonusXp = 0;

  for (const ach of achievements) {
    if (unlockedIdSet.has(ach.id)) {
      continue;
    }

    let eligible = false;
    if (ach.ruleType === "QUEST_COMPLETED") {
      eligible = passedQuestSlugs.has(ach.ruleTarget);
    } else if (ach.ruleType === "WORLD_QUEST_COUNT") {
      const doneCount = passedQuestIdsByWorld.get(ach.ruleTarget)?.size ?? 0;
      eligible = doneCount >= ach.ruleThreshold;
    } else if (ach.ruleType === "WORLD_UNLOCKED") {
      const targetWorld = worldBySlug.get(ach.ruleTarget);
      if (targetWorld && targetWorld.landingStatus !== "coming_soon") {
        if (!targetWorld.prerequisiteWorldSlug) {
          eligible = true;
        } else {
          const prereqWorld = worldBySlug.get(targetWorld.prerequisiteWorldSlug);
          const requiredIds = (prereqWorld?.chapters ?? [])
            .filter((c) => c.quest && c.quest.publishStatus === "PUBLISHED")
            .map((c) => c.quest!.id);
          const doneIds =
            passedQuestIdsByWorld.get(targetWorld.prerequisiteWorldSlug) ??
            new Set<string>();
          eligible =
            requiredIds.length > 0 &&
            requiredIds.every((id) => doneIds.has(id));
        }
      }
    }

    if (!eligible) {
      continue;
    }

    await tx.userAchievement.create({
      data: {
        userId,
        achievementId: ach.id,
      },
    });

    await tx.xPTransaction.create({
      data: {
        userId,
        idempotencyKey: `achievement:${ach.id}`,
        sourceType: "achievement",
        sourceSlug: ach.code,
        title: `Achievement: ${ach.title}`,
        xpAmount: ach.xpBonus,
      },
    });

    unlockedIdSet.add(ach.id);
    bonusXp += ach.xpBonus;
    newlyUnlocked.push({
      id: ach.code,
      code: ach.code,
      slug: ach.slug,
      title: ach.title,
      xpBonus: ach.xpBonus,
      tone: ach.tone,
      iconName: ach.iconName,
    });
  }

  return { newlyUnlocked, bonusXp };
}

export async function completeLessonAtomic(
  db: PrismaClient,
  userId: string,
  lessonSlug: string,
) {
  const lesson = await db.lesson.findFirst({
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
        include: { world: true },
      },
    },
  });

  if (!lesson) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Materi lesson tidak ditemukan.");
  }

  const unlocked = await isWorldUnlockedForUser(
    db,
    userId,
    lesson.chapter.world.slug,
  );
  if (!unlocked) {
    throw new ServiceHttpError(
      403,
      "FORBIDDEN",
      "Dunia untuk materi ini masih terkunci. Selesaikan dunia sebelumnya terlebih dahulu.",
    );
  }

  try {
    return await db.$transaction(async (tx) => {
      const profile = await tx.playerProfile.findUniqueOrThrow({
        where: { userId },
      });
      const previousLevel = getLevelProgress(profile.totalXp).level;
      const idempotencyKey = `lesson:${lesson.id}`;

      const existingTx = await tx.xPTransaction.findUnique({
        where: {
          userId_idempotencyKey: { userId, idempotencyKey },
        },
      });

      if (existingTx) {
        return {
          alreadyCompleted: true,
          xpAwarded: 0,
          achievementBonusXp: 0,
          totalXpAwarded: 0,
          totalXp: profile.totalXp,
          previousLevel,
          newLevel: previousLevel,
          leveledUp: false,
          newlyUnlockedAchievements: [] as ServerUnlockedAchievement[],
        };
      }

      await tx.lessonProgress.upsert({
        where: {
          userId_lessonId: { userId, lessonId: lesson.id },
        },
        update: {
          status: "completed",
          completedAt: new Date(),
        },
        create: {
          userId,
          lessonId: lesson.id,
          status: "completed",
          completedAt: new Date(),
        },
      });

      await tx.xPTransaction.create({
        data: {
          userId,
          idempotencyKey,
          sourceType: "lesson",
          sourceSlug: lesson.slug,
          title: `Materi: ${lesson.title}`,
          xpAmount: lesson.xpReward,
        },
      });

      const achOutcome = await syncAndUnlockAchievementsTx(tx, userId);
      const totalXpAwarded = lesson.xpReward + achOutcome.bonusXp;
      const nextTotalXp = profile.totalXp + totalXpAwarded;
      const newLevel = getLevelProgress(nextTotalXp).level;

      await tx.playerProfile.update({
        where: { userId },
        data: {
          totalXp: nextTotalXp,
          level: newLevel,
        },
      });

      return {
        alreadyCompleted: false,
        xpAwarded: lesson.xpReward,
        achievementBonusXp: achOutcome.bonusXp,
        totalXpAwarded,
        totalXp: nextTotalXp,
        previousLevel,
        newLevel,
        leveledUp: newLevel > previousLevel,
        newlyUnlockedAchievements: achOutcome.newlyUnlocked,
      };
    });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      const profile = await db.playerProfile.findUniqueOrThrow({
        where: { userId },
      });
      const lvl = getLevelProgress(profile.totalXp).level;
      return {
        alreadyCompleted: true,
        xpAwarded: 0,
        achievementBonusXp: 0,
        totalXpAwarded: 0,
        totalXp: profile.totalXp,
        previousLevel: lvl,
        newLevel: lvl,
        leveledUp: false,
        newlyUnlockedAchievements: [] as ServerUnlockedAchievement[],
      };
    }
    throw err;
  }
}

export async function saveQuestDraft(
  db: PrismaClient,
  userId: string,
  questSlug: string,
  htmlCode: string,
  cssCode: string,
) {
  if (
    htmlCode.length > MAX_PLAYGROUND_CODE_LENGTH ||
    cssCode.length > MAX_PLAYGROUND_CODE_LENGTH
  ) {
    throw new ServiceHttpError(
      400,
      "VALIDATION_ERROR",
      `Panjang HTML maupun CSS maksimal ${MAX_PLAYGROUND_CODE_LENGTH.toLocaleString("id-ID")} karakter.`,
    );
  }

  const quest = await db.quest.findFirst({
    where: {
      slug: questSlug,
      publishStatus: "PUBLISHED",
      chapter: {
        publishStatus: "PUBLISHED",
        world: { publishStatus: "PUBLISHED" },
      },
    },
    include: {
      chapter: { include: { world: true } },
    },
  });

  if (!quest) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Coding Quest tidak ditemukan.");
  }

  const unlocked = await isWorldUnlockedForUser(
    db,
    userId,
    quest.chapter.world.slug,
  );
  if (!unlocked) {
    throw new ServiceHttpError(
      403,
      "FORBIDDEN",
      "Dunia untuk quest ini masih terkunci.",
    );
  }

  const { sanitizedHtml, sanitizedCss } = sanitizeEvaluatorInputs(
    htmlCode,
    cssCode,
  );

  return db.$transaction(async (tx) => {
    const existingDraft = await tx.questSubmission.findFirst({
      where: { userId, questId: quest.id, isLatestDraft: true },
    });

    if (existingDraft && !existingDraft.isPassingSnapshot) {
      return tx.questSubmission.update({
        where: { id: existingDraft.id },
        data: {
          htmlCode: sanitizedHtml,
          cssCode: sanitizedCss,
          updatedAt: new Date(),
        },
        select: {
          id: true,
          questId: true,
          htmlCode: true,
          cssCode: true,
          updatedAt: true,
        },
      });
    }

    if (existingDraft) {
      await tx.questSubmission.update({
        where: { id: existingDraft.id },
        data: { isLatestDraft: false },
      });
    }

    return tx.questSubmission.create({
      data: {
        userId,
        questId: quest.id,
        status: "draft",
        htmlCode: sanitizedHtml,
        cssCode: sanitizedCss,
        passed: false,
        passedTests: 0,
        totalTests: 0,
        resultsJson: "[]",
        isLatestDraft: true,
        isPassingSnapshot: false,
      },
      select: {
        id: true,
        questId: true,
        htmlCode: true,
        cssCode: true,
        updatedAt: true,
      },
    });
  });
}

export async function submitQuestAtomic(
  db: PrismaClient,
  userId: string,
  questSlug: string,
  input: {
    htmlCode: string;
    cssCode: string;
    allPassed: boolean;
    testResults: readonly QuestSubmitTestResultInput[];
  },
) {
  if (
    input.htmlCode.length > MAX_PLAYGROUND_CODE_LENGTH ||
    input.cssCode.length > MAX_PLAYGROUND_CODE_LENGTH
  ) {
    throw new ServiceHttpError(
      400,
      "VALIDATION_ERROR",
      `Panjang kode HTML/CSS maksimal ${MAX_PLAYGROUND_CODE_LENGTH.toLocaleString("id-ID")} karakter.`,
    );
  }

  const quest = await db.quest.findFirst({
    where: {
      slug: questSlug,
      publishStatus: "PUBLISHED",
      chapter: {
        publishStatus: "PUBLISHED",
        world: { publishStatus: "PUBLISHED" },
      },
    },
    include: {
      chapter: { include: { world: true } },
      testCases: { orderBy: { order: "asc" } },
    },
  });

  if (!quest) {
    throw new ServiceHttpError(404, "NOT_FOUND", "Coding Quest tidak ditemukan.");
  }

  const unlocked = await isWorldUnlockedForUser(
    db,
    userId,
    quest.chapter.world.slug,
  );
  if (!unlocked) {
    throw new ServiceHttpError(
      403,
      "FORBIDDEN",
      "Quest ini berada pada dunia yang masih terkunci.",
    );
  }

  const { sanitizedHtml, sanitizedCss, hasBlockedUnsafeMarkup } =
    sanitizeEvaluatorInputs(input.htmlCode, input.cssCode);

  const resultByCodeId = new Map(
    input.testResults.map((item) => [item.testCaseId, item]),
  );

  for (const tc of quest.testCases) {
    if (!resultByCodeId.has(tc.codeId)) {
      throw new ServiceHttpError(
        400,
        "VALIDATION_ERROR",
        `Hasil evaluasi belum lengkap: test case "${tc.codeId}" tidak ditemukan.`,
      );
    }
  }

  const totalTests = quest.testCases.length;
  const passedTests = quest.testCases.filter(
    (tc) => resultByCodeId.get(tc.codeId)?.status === "passed",
  ).length;
  const serverVerifiedPass =
    input.allPassed &&
    totalTests > 0 &&
    passedTests === totalTests &&
    sanitizedHtml.trim().length > 0;

  if (hasBlockedUnsafeMarkup) {
    logWarn("quest_submit_sanitized_markup", {
      userId,
      questSlug,
    });
  }

  try {
    return await db.$transaction(async (tx) => {
      const profile = await tx.playerProfile.findUniqueOrThrow({
        where: { userId },
      });
      const previousLevel = getLevelProgress(profile.totalXp).level;

      // Pertahankan hanya 1 penanda isLatestDraft aktif
      await tx.questSubmission.updateMany({
        where: { userId, questId: quest.id, isLatestDraft: true },
        data: { isLatestDraft: false },
      });

      if (serverVerifiedPass) {
        await tx.questSubmission.updateMany({
          where: { userId, questId: quest.id, isPassingSnapshot: true },
          data: { isPassingSnapshot: false },
        });
      }

      const submission = await tx.questSubmission.create({
        data: {
          userId,
          questId: quest.id,
          status: serverVerifiedPass ? "passed" : "failed",
          htmlCode: sanitizedHtml,
          cssCode: sanitizedCss,
          passed: serverVerifiedPass,
          passedTests,
          totalTests,
          resultsJson: JSON.stringify(input.testResults),
          isLatestDraft: true,
          isPassingSnapshot: serverVerifiedPass,
        },
      });

      if (!serverVerifiedPass) {
        const worldProgress = await computeServerWorldStates(tx, userId);
        return {
          submissionId: submission.id,
          passed: false,
          alreadyCompleted: false,
          xpAwarded: 0,
          achievementBonusXp: 0,
          totalXpAwarded: 0,
          previousTotalXp: profile.totalXp,
          totalXp: profile.totalXp,
          previousLevel,
          newLevel: previousLevel,
          leveledUp: false,
          newlyUnlockedAchievements: [] as ServerUnlockedAchievement[],
          worldProgress,
        };
      }

      const questTxKey = `quest:${quest.id}`;
      const existingQuestTx = await tx.xPTransaction.findUnique({
        where: {
          userId_idempotencyKey: { userId, idempotencyKey: questTxKey },
        },
      });

      if (existingQuestTx) {
        const worldProgress = await computeServerWorldStates(tx, userId);
        return {
          submissionId: submission.id,
          passed: true,
          alreadyCompleted: true,
          xpAwarded: 0,
          achievementBonusXp: 0,
          totalXpAwarded: 0,
          previousTotalXp: profile.totalXp,
          totalXp: profile.totalXp,
          previousLevel,
          newLevel: previousLevel,
          leveledUp: false,
          newlyUnlockedAchievements: [] as ServerUnlockedAchievement[],
          worldProgress,
        };
      }

      await tx.xPTransaction.create({
        data: {
          userId,
          idempotencyKey: questTxKey,
          sourceType: "quest",
          sourceSlug: quest.slug,
          title: `Quest: ${quest.title}`,
          xpAmount: quest.xpReward,
        },
      });

      const achOutcome = await syncAndUnlockAchievementsTx(tx, userId);
      const totalXpAwarded = quest.xpReward + achOutcome.bonusXp;
      const nextTotalXp = profile.totalXp + totalXpAwarded;
      const newLevel = getLevelProgress(nextTotalXp).level;

      await tx.playerProfile.update({
        where: { userId },
        data: {
          totalXp: nextTotalXp,
          level: newLevel,
        },
      });

      const worldProgress = await computeServerWorldStates(tx, userId);

      return {
        submissionId: submission.id,
        passed: true,
        alreadyCompleted: false,
        xpAwarded: quest.xpReward,
        achievementBonusXp: achOutcome.bonusXp,
        totalXpAwarded,
        previousTotalXp: profile.totalXp,
        totalXp: nextTotalXp,
        previousLevel,
        newLevel,
        leveledUp: newLevel > previousLevel,
        newlyUnlockedAchievements: achOutcome.newlyUnlocked,
        worldProgress,
      };
    });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      const [profile, worldProgress] = await Promise.all([
        db.playerProfile.findUniqueOrThrow({ where: { userId } }),
        computeServerWorldStates(db, userId),
      ]);
      const lvl = getLevelProgress(profile.totalXp).level;
      return {
        submissionId: "concurrent-replay",
        passed: true,
        alreadyCompleted: true,
        xpAwarded: 0,
        achievementBonusXp: 0,
        totalXpAwarded: 0,
        previousTotalXp: profile.totalXp,
        totalXp: profile.totalXp,
        previousLevel: lvl,
        newLevel: lvl,
        leveledUp: false,
        newlyUnlockedAchievements: [] as ServerUnlockedAchievement[],
        worldProgress,
      };
    }
    throw err;
  }
}

export async function getPlayerSummary(db: PrismaClient, userId: string) {
  const [
    profile,
    worlds,
    lessonRows,
    submissionRows,
    xpHistory,
    unlockedAch,
    allAch,
  ] = await Promise.all([
    db.playerProfile.findUniqueOrThrow({ where: { userId } }),
    fetchPublishedWorldsForState(db),
    db.lessonProgress.findMany({
      where: { userId, status: "completed" },
      select: {
        lessonId: true,
        lesson: { select: { slug: true } },
      },
    }),
    db.questSubmission.findMany({
      where: { userId },
      select: {
        questId: true,
        passed: true,
        isLatestDraft: true,
        isPassingSnapshot: true,
        quest: { select: { slug: true } },
      },
    }),
    db.xPTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    db.userAchievement.findMany({
      where: { userId },
      orderBy: { unlockedAt: "desc" },
      include: { achievement: true },
    }),
    db.achievement.count({ where: { publishStatus: "PUBLISHED" } }),
  ]);

  const progressSets = buildUserProgressSets(lessonRows, submissionRows);
  const worldProgress = buildServerWorldStates(worlds, progressSets);
  const completedLessonSlugs = lessonRows.map((l) => l.lesson.slug);
  const completedQuestSlugs = Array.from(
    new Set(
      submissionRows
        .filter((r) => r.passed && r.isPassingSnapshot)
        .map((r) => r.quest.slug),
    ),
  );
  const inProgressQuestSlugs = submissionRows
    .filter((r) => r.isLatestDraft && !r.passed)
    .map((r) => r.quest.slug);

  return {
    profile: {
      displayName: profile.displayName,
      roleLabel: profile.roleLabel,
      avatarId: profile.avatarId,
      bio: profile.bio,
      totalXp: profile.totalXp,
      levelInfo: getLevelProgress(profile.totalXp),
    },
    stats: {
      completedLessonsCount: completedLessonSlugs.length,
      completedQuestsCount: completedQuestSlugs.length,
      unlockedAchievementsCount: unlockedAch.length,
      totalAchievementsCount: allAch,
    },
    completedLessonSlugs,
    completedQuestSlugs,
    inProgressQuestSlugs,
    worldProgress,
    recentAchievements: unlockedAch.slice(0, 3).map((ua) => ({
      id: ua.achievement.code,
      slug: ua.achievement.slug,
      title: ua.achievement.title,
      criteriaText: ua.achievement.criteriaText,
      xpBonus: ua.achievement.xpBonus,
      tone: ua.achievement.tone,
      iconName: ua.achievement.iconName,
      unlockedAt: ua.unlockedAt.toISOString(),
    })),
    recentHistory: xpHistory.map((item) => ({
      id: item.id,
      sourceType: item.sourceType,
      sourceSlug: item.sourceSlug,
      title: item.title,
      xpDelta: item.xpAmount,
      createdAt: item.createdAt.toISOString(),
    })),
  };
}

export async function listAchievementsWithProgress(
  db: PrismaClient,
  userId?: string,
) {
  const [achievements, progress, userUnlocked] = await Promise.all([
    db.achievement.findMany({
      where: { publishStatus: "PUBLISHED" },
      orderBy: { xpBonus: "asc" },
    }),
    getCompletedSlugsForUser(db, userId),
    userId
      ? db.userAchievement.findMany({
          where: { userId },
          include: { achievement: { select: { code: true } } },
        })
      : Promise.resolve([]),
  ]);

  const worlds = await db.world.findMany({
    where: { publishStatus: "PUBLISHED" },
    include: {
      chapters: {
        where: { publishStatus: "PUBLISHED" },
        include: { quest: { select: { id: true, publishStatus: true } } },
      },
    },
  });

  const questWorldBySlug = new Map<string, string>();
  const worldBySlug = new Map(worlds.map((w) => [w.slug, w]));
  for (const w of worlds) {
    for (const c of w.chapters) {
      if (c.quest && c.quest.publishStatus === "PUBLISHED") {
        questWorldBySlug.set(c.quest.id, w.slug);
      }
    }
  }

  const passedCountByWorld = new Map<string, number>();
  for (const qId of progress.passedQuestIds) {
    const wSlug = questWorldBySlug.get(qId);
    if (wSlug) {
      passedCountByWorld.set(wSlug, (passedCountByWorld.get(wSlug) ?? 0) + 1);
    }
  }

  const unlockedAtByCode = new Map(
    userUnlocked.map((u) => [u.achievement.code, u.unlockedAt.toISOString()]),
  );

  return achievements.map((ach) => {
    let currentProgress = 0;
    const targetProgress = Math.max(1, ach.ruleThreshold);

    if (ach.ruleType === "QUEST_COMPLETED") {
      currentProgress = progress.passedQuestSlugs.has(ach.ruleTarget) ? 1 : 0;
    } else if (ach.ruleType === "WORLD_QUEST_COUNT") {
      currentProgress = Math.min(
        passedCountByWorld.get(ach.ruleTarget) ?? 0,
        targetProgress,
      );
    } else if (ach.ruleType === "WORLD_UNLOCKED") {
      const targetWorld = worldBySlug.get(ach.ruleTarget);
      if (targetWorld?.prerequisiteWorldSlug) {
        const prereqWorld = worldBySlug.get(targetWorld.prerequisiteWorldSlug);
        const totalReq = (prereqWorld?.chapters ?? []).filter(
          (c) => c.quest && c.quest.publishStatus === "PUBLISHED",
        ).length;
        const doneReq =
          passedCountByWorld.get(targetWorld.prerequisiteWorldSlug) ?? 0;
        currentProgress = totalReq > 0 && doneReq >= totalReq ? 1 : 0;
      }
    }

    const unlockedAt = unlockedAtByCode.get(ach.code) ?? null;

    return {
      id: ach.code,
      slug: ach.slug,
      title: ach.title,
      description: ach.description,
      criteriaText: ach.criteriaText,
      xpBonus: ach.xpBonus,
      tone: ach.tone,
      iconName: ach.iconName,
      unlocked: unlockedAt !== null,
      unlockedAt,
      currentProgress,
      targetProgress,
    };
  });
}

export async function mergeGuestProgressAtomic(
  db: PrismaClient,
  userId: string,
  input: {
    completedLessonSlugs: readonly string[];
    completedQuestSlugs: readonly string[];
    drafts?: ReadonlyArray<{
      questSlug: string;
      htmlCode: string;
      cssCode: string;
    }>;
  },
) {
  const uniqueLessons = Array.from(new Set(input.completedLessonSlugs));
  const uniqueQuests = Array.from(new Set(input.completedQuestSlugs));

  // Urutkan berdasar urutan world.order & chapter.order agar HTML Village diproses sebelum CSS Workshop
  const lessonsInOrder = await db.lesson.findMany({
    where: {
      slug: { in: uniqueLessons },
      publishStatus: "PUBLISHED",
    },
    include: {
      chapter: { include: { world: true } },
    },
    orderBy: [
      { chapter: { world: { order: "asc" } } },
      { chapter: { order: "asc" } },
    ],
  });

  const questsInOrder = await db.quest.findMany({
    where: {
      slug: { in: uniqueQuests },
      publishStatus: "PUBLISHED",
    },
    include: {
      chapter: { include: { world: true } },
      testCases: { orderBy: { order: "asc" } },
    },
    orderBy: [
      { chapter: { world: { order: "asc" } } },
      { chapter: { order: "asc" } },
    ],
  });

  let mergedLessons = 0;
  let mergedQuests = 0;
  let totalXpAwarded = 0;
  const newlyUnlockedMap = new Map<string, ServerUnlockedAchievement>();

  // Proses per dunia secara berurutan agar prasyarat dunia tetap ditegakkan secara otoritatif
  const worlds = await db.world.findMany({
    where: { publishStatus: "PUBLISHED" },
    orderBy: { order: "asc" },
  });

  for (const world of worlds) {
    const worldLessons = lessonsInOrder.filter(
      (l) => l.chapter.world.slug === world.slug,
    );
    for (const lesson of worldLessons) {
      const unlocked = await isWorldUnlockedForUser(db, userId, world.slug);
      if (!unlocked) continue;
      const outcome = await completeLessonAtomic(db, userId, lesson.slug);
      if (!outcome.alreadyCompleted) {
        mergedLessons += 1;
        totalXpAwarded += outcome.totalXpAwarded;
        for (const ach of outcome.newlyUnlockedAchievements) {
          newlyUnlockedMap.set(ach.id, ach);
        }
      }
    }

    const worldQuests = questsInOrder.filter(
      (q) => q.chapter.world.slug === world.slug,
    );
    for (const quest of worldQuests) {
      const unlocked = await isWorldUnlockedForUser(db, userId, world.slug);
      if (!unlocked) continue;
      if (quest.testCases.length === 0) continue;

      const draftMatch = input.drafts?.find((d) => d.questSlug === quest.slug);
      const outcome = await submitQuestAtomic(db, userId, quest.slug, {
        htmlCode: draftMatch?.htmlCode ?? quest.starterHtml,
        cssCode: draftMatch?.cssCode ?? quest.starterCss,
        allPassed: true,
        testResults: quest.testCases.map((tc) => ({
          testCaseId: tc.codeId,
          status: "passed" as const,
          actualSummary: "Digabungkan dari progres sesi tamu",
        })),
      });

      if (outcome.passed && !outcome.alreadyCompleted) {
        mergedQuests += 1;
        totalXpAwarded += outcome.totalXpAwarded;
        for (const ach of outcome.newlyUnlockedAchievements) {
          newlyUnlockedMap.set(ach.id, ach);
        }
      }
    }
  }

  for (const draft of input.drafts ?? []) {
    try {
      await saveQuestDraft(
        db,
        userId,
        draft.questSlug,
        draft.htmlCode,
        draft.cssCode,
      );
    } catch {
      // Abaikan draft tamu untuk slug tidak valid atau dunia masih terkunci
    }
  }

  const summary = await getPlayerSummary(db, userId);

  return {
    mergedLessons,
    mergedQuests,
    totalXpAwarded,
    newlyUnlockedAchievements: Array.from(newlyUnlockedMap.values()),
    summary,
  };
}
