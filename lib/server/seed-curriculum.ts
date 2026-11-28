import type { PrismaClient } from "@prisma/client";
import { ACHIEVEMENTS } from "@/data/achievements";
import { XP_REWARDS } from "@/data/gamification-config";
import { ALL_LESSONS } from "@/data/lessons";
import { ALL_QUESTS } from "@/data/quests";
import { WORLDS } from "@/data/worlds";
import { hashPassword } from "./auth";

interface AchievementRuleSeedMeta {
  ruleType: string;
  ruleTarget: string;
  ruleThreshold: number;
}

const ACHIEVEMENT_RULES: Record<string, AchievementRuleSeedMeta> = {
  "ach-first-step": {
    ruleType: "QUEST_COMPLETED",
    ruleTarget: "quest-html-struktur-dokumen",
    ruleThreshold: 1,
  },
  "ach-clean-structure": {
    ruleType: "QUEST_COMPLETED",
    ruleTarget: "quest-html-semantik-dasar",
    ruleThreshold: 1,
  },
  "ach-html-villager": {
    ruleType: "WORLD_QUEST_COUNT",
    ruleTarget: "html-village",
    ruleThreshold: 5,
  },
  "ach-world-explorer": {
    ruleType: "WORLD_UNLOCKED",
    ruleTarget: "css-workshop",
    ruleThreshold: 1,
  },
  "ach-css-apprentice": {
    ruleType: "WORLD_QUEST_COUNT",
    ruleTarget: "css-workshop",
    ruleThreshold: 2,
  },
  "ach-css-master": {
    ruleType: "WORLD_QUEST_COUNT",
    ruleTarget: "css-workshop",
    ruleThreshold: 5,
  },
  "ach-layout-architect": {
    ruleType: "WORLD_QUEST_COUNT",
    ruleTarget: "layout-kingdom",
    ruleThreshold: 4,
  },
  "ach-responsive-guardian": {
    ruleType: "WORLD_QUEST_COUNT",
    ruleTarget: "responsive-city",
    ruleThreshold: 3,
  },
  "ach-creators-champion": {
    ruleType: "WORLD_QUEST_COUNT",
    ruleTarget: "creators-realm",
    ruleThreshold: 3,
  },
};

export interface SeedOptions {
  includeDemoUsers?: boolean;
}

/**
 * Mengisi katalog 5 dunia, 20 chapter, 20 lesson, 20 quest + test cases, dan 9 achievement secara idempotent.
 */
export async function seedDatabase(
  db: PrismaClient,
  options: SeedOptions = {},
): Promise<void> {
  const lessonsBySlug = new Map(ALL_LESSONS.map((l) => [l.slug, l]));
  const questsBySlug = new Map(ALL_QUESTS.map((q) => [q.slug, q]));

  for (const world of WORLDS) {
    const dbWorld = await db.world.upsert({
      where: { slug: world.slug },
      update: {
        order: world.order,
        name: world.name,
        subtitle: world.subtitle,
        focusSummary: world.focusSummary,
        learningOutcome: world.learningOutcome,
        topicsJson: JSON.stringify(world.topics),
        xpTotal: world.xpTotal,
        landingStatus: world.landingStatus,
        prerequisiteWorldSlug: world.prerequisiteWorldSlug ?? null,
        prerequisiteText: world.prerequisiteText,
        accentTone: world.accentTone,
        artworkSrc: world.artworkSrc,
        artworkAlt: world.artworkAlt,
        mapCoordinateJson: JSON.stringify(world.mapCoordinate),
        publishStatus: "PUBLISHED",
      },
      create: {
        slug: world.slug,
        order: world.order,
        name: world.name,
        subtitle: world.subtitle,
        focusSummary: world.focusSummary,
        learningOutcome: world.learningOutcome,
        topicsJson: JSON.stringify(world.topics),
        xpTotal: world.xpTotal,
        landingStatus: world.landingStatus,
        prerequisiteWorldSlug: world.prerequisiteWorldSlug ?? null,
        prerequisiteText: world.prerequisiteText,
        accentTone: world.accentTone,
        artworkSrc: world.artworkSrc,
        artworkAlt: world.artworkAlt,
        mapCoordinateJson: JSON.stringify(world.mapCoordinate),
        publishStatus: "PUBLISHED",
      },
    });

    for (const ch of world.chapters) {
      const dbChapter = await db.chapter.upsert({
        where: {
          worldId_order: {
            worldId: dbWorld.id,
            order: ch.order,
          },
        },
        update: {
          title: ch.title,
          topicTag: ch.topicTag,
          publishStatus: "PUBLISHED",
        },
        create: {
          worldId: dbWorld.id,
          order: ch.order,
          title: ch.title,
          topicTag: ch.topicTag,
          publishStatus: "PUBLISHED",
        },
      });

      if (ch.lessonSlug) {
        const lesson = lessonsBySlug.get(ch.lessonSlug);
        if (lesson) {
          const contentJson = JSON.stringify({
            storyIntro: lesson.storyIntro,
            dialogue: lesson.dialogue,
            objectives: lesson.objectives,
            explanations: lesson.explanations,
            codeExample: lesson.codeExample,
            quickPractice: lesson.quickPractice,
          });

          await db.lesson.upsert({
            where: { slug: lesson.slug },
            update: {
              chapterId: dbChapter.id,
              title: lesson.title,
              estimatedMinutes: lesson.estimatedMinutes,
              xpReward: XP_REWARDS.lessonComplete,
              contentJson,
              publishStatus: "PUBLISHED",
            },
            create: {
              chapterId: dbChapter.id,
              slug: lesson.slug,
              title: lesson.title,
              estimatedMinutes: lesson.estimatedMinutes,
              xpReward: XP_REWARDS.lessonComplete,
              contentJson,
              publishStatus: "PUBLISHED",
            },
          });
        }
      }

      if (ch.questSlug) {
        const quest = questsBySlug.get(ch.questSlug);
        if (quest) {
          const dbQuest = await db.quest.upsert({
            where: { slug: quest.slug },
            update: {
              chapterId: dbChapter.id,
              title: quest.title,
              summary: quest.summary,
              xpReward: quest.xpReward,
              estimatedMinutes: quest.estimatedMinutes,
              previewTheme: quest.previewTheme,
              scenarioTag: quest.scenarioTag,
              brief: quest.brief,
              starterHtml: quest.starterHtml,
              starterCss: quest.starterCss,
              criteriaJson: JSON.stringify(quest.criteria),
              hintsJson: JSON.stringify(quest.hints),
              publishStatus: "PUBLISHED",
            },
            create: {
              chapterId: dbChapter.id,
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
              criteriaJson: JSON.stringify(quest.criteria),
              hintsJson: JSON.stringify(quest.hints),
              publishStatus: "PUBLISHED",
            },
          });

          for (let idx = 0; idx < quest.testCases.length; idx += 1) {
            const tc = quest.testCases[idx];
            await db.questTestCase.upsert({
              where: {
                questId_codeId: {
                  questId: dbQuest.id,
                  codeId: tc.id,
                },
              },
              update: {
                order: idx + 1,
                title: tc.title,
                description: tc.description,
                category: tc.category,
                viewportWidth: tc.viewportWidth ?? null,
                ruleJson: JSON.stringify(tc.rule),
                failureHint: tc.failureHint,
              },
              create: {
                questId: dbQuest.id,
                codeId: tc.id,
                order: idx + 1,
                title: tc.title,
                description: tc.description,
                category: tc.category,
                viewportWidth: tc.viewportWidth ?? null,
                ruleJson: JSON.stringify(tc.rule),
                failureHint: tc.failureHint,
              },
            });
          }
        }
      }
    }
  }

  for (const ach of ACHIEVEMENTS) {
    const meta = ACHIEVEMENT_RULES[ach.id] ?? {
      ruleType: "QUEST_COMPLETED",
      ruleTarget: ach.id,
      ruleThreshold: 1,
    };

    await db.achievement.upsert({
      where: { code: ach.id },
      update: {
        slug: ach.slug,
        title: ach.title,
        description: ach.description,
        criteriaText: ach.criteriaText,
        ruleType: meta.ruleType,
        ruleTarget: meta.ruleTarget,
        ruleThreshold: meta.ruleThreshold,
        xpBonus: ach.xpBonus,
        tone: ach.tone,
        iconName: ach.iconName,
        publishStatus: "PUBLISHED",
      },
      create: {
        code: ach.id,
        slug: ach.slug,
        title: ach.title,
        description: ach.description,
        criteriaText: ach.criteriaText,
        ruleType: meta.ruleType,
        ruleTarget: meta.ruleTarget,
        ruleThreshold: meta.ruleThreshold,
        xpBonus: ach.xpBonus,
        tone: ach.tone,
        iconName: ach.iconName,
        publishStatus: "PUBLISHED",
      },
    });
  }

  if (options.includeDemoUsers && process.env.NODE_ENV !== "production") {
    const demoPasswordHash = await hashPassword("DemoBelajar123!");

    const learner = await db.user.upsert({
      where: { email: "demo-learner@example.invalid" },
      update: {},
      create: {
        email: "demo-learner@example.invalid",
        passwordHash: demoPasswordHash,
        role: "LEARNER",
      },
    });

    await db.playerProfile.upsert({
      where: { userId: learner.id },
      update: {},
      create: {
        userId: learner.id,
        displayName: "Petualang Demo",
        roleLabel: "Peserta HTML Village",
        avatarId: "coder-emerald",
        bio: "Akun demo pengembangan non-PII untuk menguji alur belajar.",
        totalXp: 0,
        level: 1,
      },
    });

    const admin = await db.user.upsert({
      where: { email: "demo-admin@example.invalid" },
      update: {},
      create: {
        email: "demo-admin@example.invalid",
        passwordHash: demoPasswordHash,
        role: "ADMIN",
      },
    });

    await db.playerProfile.upsert({
      where: { userId: admin.id },
      update: {},
      create: {
        userId: admin.id,
        displayName: "Kurator Konten",
        roleLabel: "Admin Kurikulum",
        avatarId: "coder-purple",
        bio: "Akun demo pengembangan dengan hak akses admin untuk Fase 13.",
        totalXp: 0,
        level: 1,
      },
    });
  }
}
