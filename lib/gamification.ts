import { ACHIEVEMENTS } from "@/data/achievements";
import { LEVEL_THRESHOLDS } from "@/data/gamification-config";
import {
  ALL_QUESTS,
  CREATORS_REALM_QUESTS,
  CSS_WORKSHOP_QUESTS,
  HTML_VILLAGE_QUESTS,
  LAYOUT_KINGDOM_QUESTS,
  RESPONSIVE_CITY_QUESTS,
} from "@/data/quests";
import { WORLDS } from "@/data/worlds";
import type { WorldSlug } from "@/types/curriculum";
import type {
  AchievementItem,
  AchievementProgressItem,
  LevelProgressInfo,
  UnlockedAchievement,
} from "@/types/gamification";
import type { PlayerWorldProgress } from "@/types/player";

/**
 * Menghitung level aktif dan progres XP menuju level berikutnya dari konfigurasi terpusat.
 */
export function getLevelProgress(totalXp: number): LevelProgressInfo {
  const safeXp = Math.max(0, totalXp);

  let currentIndex = 0;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i += 1) {
    if (safeXp >= LEVEL_THRESHOLDS[i].minXp) {
      currentIndex = i;
    }
  }

  const current = LEVEL_THRESHOLDS[currentIndex];
  const next = LEVEL_THRESHOLDS[currentIndex + 1];

  if (!next) {
    return {
      level: current.level,
      levelTitle: current.title,
      totalXp: safeXp,
      currentLevelMinXp: current.minXp,
      nextLevelMinXp: current.minXp,
      xpIntoLevel: safeXp - current.minXp,
      xpNeededForNextLevel: 0,
      xpRemaining: 0,
      progressPercent: 100,
      isMaxLevel: true,
    };
  }

  const xpIntoLevel = safeXp - current.minXp;
  const xpNeededForNextLevel = Math.max(next.minXp - current.minXp, 1);
  const xpRemaining = Math.max(next.minXp - safeXp, 0);
  const progressPercent = Math.min(
    100,
    Math.round((xpIntoLevel / xpNeededForNextLevel) * 100),
  );

  return {
    level: current.level,
    levelTitle: current.title,
    totalXp: safeXp,
    currentLevelMinXp: current.minXp,
    nextLevelMinXp: next.minXp,
    xpIntoLevel,
    xpNeededForNextLevel,
    xpRemaining,
    progressPercent,
    isMaxLevel: false,
  };
}

export interface ResolvedAchievementEntry {
  item: AchievementItem;
  unlockedAtLabel: string;
}

/**
 * Menggabungkan daftar ID achievement terbuka dengan metadata achievement.
 */
export function resolveUnlockedAchievements(
  unlocked: readonly UnlockedAchievement[],
): ResolvedAchievementEntry[] {
  const byId = new Map(ACHIEVEMENTS.map((item) => [item.id, item]));

  return unlocked
    .map((entry) => {
      const item = byId.get(entry.achievementId);
      if (!item) {
        return null;
      }
      return {
        item,
        unlockedAtLabel: entry.unlockedAtLabel,
      };
    })
    .filter((entry): entry is ResolvedAchievementEntry => entry !== null);
}

/**
 * Mengevaluasi status dan progres seluruh 9 achievement berdasarkan quest & lesson yang selesai.
 */
export function evaluateAchievementStatuses(
  completedLessonSlugs: readonly string[],
  completedQuestSlugs: readonly string[],
  existingUnlocked: readonly UnlockedAchievement[],
): AchievementProgressItem[] {
  const doneLessons = new Set(completedLessonSlugs);
  const doneQuests = new Set(completedQuestSlugs);
  const unlockedMap = new Map(
    existingUnlocked.map((entry) => [entry.achievementId, entry.unlockedAtLabel]),
  );

  const htmlQuestsDone = HTML_VILLAGE_QUESTS.filter((q) =>
    doneQuests.has(q.slug),
  ).length;
  const cssQuestsDone = CSS_WORKSHOP_QUESTS.filter((q) =>
    doneQuests.has(q.slug),
  ).length;
  const layoutQuestsDone = LAYOUT_KINGDOM_QUESTS.filter((q) =>
    doneQuests.has(q.slug),
  ).length;
  const responsiveQuestsDone = RESPONSIVE_CITY_QUESTS.filter((q) =>
    doneQuests.has(q.slug),
  ).length;
  const creatorQuestsDone = CREATORS_REALM_QUESTS.filter((q) =>
    doneQuests.has(q.slug),
  ).length;

  const progressById = new Map<
    string,
    { current: number; target: number }
  >([
    [
      "ach-first-step",
      {
        current: doneQuests.has("quest-html-struktur-dokumen") ? 1 : 0,
        target: 1,
      },
    ],
    [
      "ach-clean-structure",
      {
        current:
          doneQuests.has("quest-html-semantik-dasar") ||
          (doneQuests.has("quest-html-semantik-dasar") &&
            doneLessons.has("html-semantik-dasar"))
            ? 1
            : 0,
        target: 1,
      },
    ],
    [
      "ach-html-villager",
      {
        current: htmlQuestsDone,
        target: HTML_VILLAGE_QUESTS.length,
      },
    ],
    [
      "ach-world-explorer",
      {
        current: htmlQuestsDone,
        target: HTML_VILLAGE_QUESTS.length,
      },
    ],
    [
      "ach-css-apprentice",
      {
        current: Math.min(cssQuestsDone, 2),
        target: 2,
      },
    ],
    [
      "ach-css-master",
      {
        current: cssQuestsDone,
        target: CSS_WORKSHOP_QUESTS.length,
      },
    ],
    [
      "ach-layout-architect",
      {
        current: layoutQuestsDone,
        target: LAYOUT_KINGDOM_QUESTS.length,
      },
    ],
    [
      "ach-responsive-guardian",
      {
        current: responsiveQuestsDone,
        target: RESPONSIVE_CITY_QUESTS.length,
      },
    ],
    [
      "ach-creators-champion",
      {
        current: creatorQuestsDone,
        target: CREATORS_REALM_QUESTS.length,
      },
    ],
  ]);

  return ACHIEVEMENTS.map((item) => {
    const counts = progressById.get(item.id) ?? { current: 0, target: 1 };
    const criteriaMet = counts.current >= counts.target;
    const label = unlockedMap.get(item.id);
    return {
      item,
      unlocked: Boolean(label) || criteriaMet,
      unlockedAtLabel: label ?? (criteriaMet ? "Kriteria terpenuhi" : undefined),
      currentProgress: counts.current,
      targetProgress: counts.target,
    };
  });
}

/**
 * Menghitung status dan progres penyelesaian untuk ke-5 dunia belajar secara konsisten berantai.
 * HTML Village terbuka sejak awal; tiap dunia berikutnya terbuka setelah seluruh quest di dunia prasyarat selesai.
 */
export function computeWorldProgress(
  completedLessonSlugs: readonly string[],
  completedQuestSlugs: readonly string[],
): PlayerWorldProgress[] {
  const doneLessons = new Set(completedLessonSlugs);
  const doneQuests = new Set(completedQuestSlugs);

  const questsByWorld = new Map<WorldSlug, string[]>();
  for (const quest of ALL_QUESTS) {
    const bucket = questsByWorld.get(quest.worldSlug) ?? [];
    bucket.push(quest.slug);
    questsByWorld.set(quest.worldSlug, bucket);
  }

  return WORLDS.map((world) => {
    if (world.landingStatus === "coming_soon") {
      return {
        worldSlug: world.slug,
        status: "locked",
        completedChapters: 0,
        totalChapters: world.chapterCount,
      };
    }

    if (world.prerequisiteWorldSlug) {
      const prereqQuestSlugs =
        questsByWorld.get(world.prerequisiteWorldSlug) ?? [];
      const prereqSatisfied =
        prereqQuestSlugs.length > 0 &&
        prereqQuestSlugs.every((slug) => doneQuests.has(slug));
      if (!prereqSatisfied) {
        return {
          worldSlug: world.slug,
          status: "locked",
          completedChapters: 0,
          totalChapters: world.chapterCount,
        };
      }
    }

    const completedChapters = world.chapters.filter((ch) => {
      const questDone = ch.questSlug ? doneQuests.has(ch.questSlug) : false;
      const lessonDone = ch.lessonSlug ? doneLessons.has(ch.lessonSlug) : false;
      return questDone || (ch.questSlug ? false : lessonDone);
    }).length;

    const hasStartedLesson = world.chapters.some(
      (c) => c.lessonSlug && doneLessons.has(c.lessonSlug),
    );

    return {
      worldSlug: world.slug,
      status:
        completedChapters >= world.chapterCount
          ? "completed"
          : completedChapters > 0 || hasStartedLesson
            ? "in_progress"
            : "available",
      completedChapters,
      totalChapters: world.chapterCount,
    };
  });
}
