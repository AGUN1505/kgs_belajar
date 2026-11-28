import { ALL_LESSONS } from "@/data/lessons";
import { ACTIVE_PLAYER_MOCK, NEW_PLAYER_MOCK } from "@/data/mock-player";
import { ALL_QUESTS } from "@/data/quests";
import { WORLDS } from "@/data/worlds";
import type {
  QuestDefinition,
  StoryLesson,
  WorldOverview,
  WorldSlug,
} from "@/types/curriculum";
import type {
  PlayerDashboardPresetId,
  PlayerMockProfile,
  WorldProgressStatus,
} from "@/types/player";

export interface LessonRouteEntry {
  lessonSlug: string;
  questSlug: string;
  worldSlug: WorldSlug;
  worldName: string;
  chapterOrder: number;
  title: string;
  topicTag: string;
}

export interface DashboardWorldCardItem {
  world: WorldOverview;
  status: WorldProgressStatus;
  completedChapters: number;
  totalChapters: number;
}

/**
 * Mengembalikan seluruh katalog dunia belajar secara berurutan.
 */
export function getAllWorlds(): readonly WorldOverview[] {
  return WORLDS;
}

/**
 * Mencari detail dunia berdasarkan slug; mengembalikan undefined jika tidak ditemukan.
 */
export function getWorldBySlug(slug: string): WorldOverview | undefined {
  return WORLDS.find((world) => world.slug === slug);
}

/**
 * Mengembalikan daftar seluruh route lesson awal yang valid untuk generateStaticParams dan lookup.
 */
export function getAllLessonRouteEntries(): LessonRouteEntry[] {
  const entries: LessonRouteEntry[] = [];

  for (const world of WORLDS) {
    for (const chapter of world.chapters) {
      if (!chapter.lessonSlug || !chapter.questSlug) {
        continue;
      }
      entries.push({
        lessonSlug: chapter.lessonSlug,
        questSlug: chapter.questSlug,
        worldSlug: world.slug,
        worldName: world.name,
        chapterOrder: chapter.order,
        title: chapter.title,
        topicTag: chapter.topicTag,
      });
    }
  }

  return entries;
}

/**
 * Mencari metadata chapter/lesson berdasarkan lessonSlug.
 */
export function getLessonPreviewBySlug(
  lessonSlug: string,
): LessonRouteEntry | undefined {
  return getAllLessonRouteEntries().find(
    (entry) => entry.lessonSlug === lessonSlug,
  );
}

/**
 * Selector data mock pemain agar UI tidak terikat langsung pada objek preset statis.
 */
export function getPlayerMockProfile(
  presetId: PlayerDashboardPresetId,
): PlayerMockProfile {
  return presetId === "new" ? NEW_PLAYER_MOCK : ACTIVE_PLAYER_MOCK;
}

/**
 * Menggabungkan katalog dunia dengan progres pemain untuk kartu dunia di Dashboard.
 */
export function getDashboardWorldCards(
  profile: PlayerMockProfile,
): DashboardWorldCardItem[] {
  const progressByWorld = new Map(
    profile.worldProgress.map((entry) => [entry.worldSlug, entry]),
  );

  return WORLDS.map((world) => {
    const progress = progressByWorld.get(world.slug);
    return {
      world,
      status: progress?.status ?? "locked",
      completedChapters: progress?.completedChapters ?? 0,
      totalChapters: progress?.totalChapters ?? world.chapterCount,
    };
  });
}

/**
 * Mengambil isi lengkap Story Lesson berdasarkan slug.
 */
export function getStoryLessonBySlug(
  lessonSlug: string,
): StoryLesson | undefined {
  return ALL_LESSONS.find((lesson) => lesson.slug === lessonSlug);
}

/**
 * Mengembalikan navigasi lesson sebelumnya dan berikutnya secara berurutan.
 */
export function getLessonAdjacentNav(lessonSlug: string): {
  prev: StoryLesson | null;
  next: StoryLesson | null;
} {
  const index = ALL_LESSONS.findIndex((lesson) => lesson.slug === lessonSlug);
  if (index === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: index > 0 ? ALL_LESSONS[index - 1] : null,
    next: index < ALL_LESSONS.length - 1 ? ALL_LESSONS[index + 1] : null,
  };
}

export interface QuestRouteEntry {
  questSlug: string;
  questTitle: string;
  lessonSlug: string;
  lessonTitle: string;
  worldSlug: WorldSlug;
  worldName: string;
  chapterOrder: number;
  xpReward: number;
}

/**
 * Mengembalikan seluruh entri quest dari katalog lesson untuk generateStaticParams `/play/[questSlug]`.
 */
export function getAllQuestRouteEntries(): QuestRouteEntry[] {
  return ALL_LESSONS.map((lesson) => ({
    questSlug: lesson.questSlug,
    questTitle: lesson.questTitle,
    lessonSlug: lesson.slug,
    lessonTitle: lesson.title,
    worldSlug: lesson.worldSlug,
    worldName: lesson.worldName,
    chapterOrder: lesson.chapterOrder,
    xpReward: lesson.xpReward,
  }));
}

/**
 * Mengambil metadata ringkas quest berdasarkan questSlug.
 */
export function getQuestPreviewBySlug(
  questSlug: string,
): QuestRouteEntry | undefined {
  return getAllQuestRouteEntries().find(
    (entry) => entry.questSlug === questSlug,
  );
}

/**
 * Mengambil definisi lengkap Coding Quest (starter code, brief, kriteria, dan petunjuk).
 */
export function getQuestBySlug(questSlug: string): QuestDefinition | undefined {
  return ALL_QUESTS.find((quest) => quest.slug === questSlug);
}

/**
 * Mengembalikan quest sebelumnya dan berikutnya untuk navigasi antar tantangan di Playground.
 */
export function getQuestAdjacentNav(questSlug: string): {
  prev: QuestDefinition | null;
  next: QuestDefinition | null;
} {
  const index = ALL_QUESTS.findIndex((quest) => quest.slug === questSlug);
  if (index === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: index > 0 ? ALL_QUESTS[index - 1] : null,
    next: index < ALL_QUESTS.length - 1 ? ALL_QUESTS[index + 1] : null,
  };
}
