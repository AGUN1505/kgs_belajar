import { describe, expect, it } from "vitest";
import {
  CREATORS_REALM_QUESTS,
  CSS_WORKSHOP_QUESTS,
  HTML_VILLAGE_QUESTS,
  LAYOUT_KINGDOM_QUESTS,
  RESPONSIVE_CITY_QUESTS,
} from "@/data/quests";
import {
  computeWorldProgress,
  evaluateAchievementStatuses,
  getLevelProgress,
} from "@/lib/gamification";
import {
  completeLessonInState,
  completeQuestInState,
  createInitialProgressState,
  derivePlayerProfileView,
  markLessonInProgress,
  markQuestInProgress,
  updatePlayerProfileInState,
} from "@/lib/progress-store";

describe("getLevelProgress thresholds", () => {
  it("computes accurate levels across all boundaries (0, 149, 150, 350, 600, 900, 1250, 1550+)", () => {
    expect(getLevelProgress(0)).toMatchObject({
      level: 1,
      xpRemaining: 150,
      isMaxLevel: false,
    });
    expect(getLevelProgress(149)).toMatchObject({
      level: 1,
      xpRemaining: 1,
    });
    expect(getLevelProgress(150)).toMatchObject({
      level: 2,
      xpRemaining: 200,
    });
    expect(getLevelProgress(350)).toMatchObject({
      level: 3,
      xpRemaining: 250,
    });
    expect(getLevelProgress(575)).toMatchObject({
      level: 3,
      xpRemaining: 25,
    });
    expect(getLevelProgress(600)).toMatchObject({
      level: 4,
      xpRemaining: 300,
    });
    expect(getLevelProgress(950)).toMatchObject({
      level: 5,
      xpRemaining: 300,
      isMaxLevel: false,
    });
    expect(getLevelProgress(1600)).toMatchObject({
      level: 7,
      isMaxLevel: true,
      progressPercent: 100,
    });
  });
});

describe("idempotent lesson and quest rewards", () => {
  it("grants +10 XP once per lesson and blocks duplicate reward on repeat", () => {
    const start = createInitialProgressState("new");
    const first = completeLessonInState(
      start,
      "html-struktur-dokumen",
      "2026-11-27T10:00:00.000Z",
    );

    expect(first.outcome.alreadyCompleted).toBe(false);
    expect(first.outcome.totalXpAwarded).toBe(10);
    expect(first.nextState.totalXp).toBe(10);
    expect(first.nextState.history).toHaveLength(1);

    const repeat = completeLessonInState(first.nextState, "html-struktur-dokumen");
    expect(repeat.outcome.alreadyCompleted).toBe(true);
    expect(repeat.outcome.totalXpAwarded).toBe(0);
    expect(repeat.nextState.totalXp).toBe(10);
    expect(repeat.nextState.history).toHaveLength(1);
  });

  it("grants quest XP + first achievement once, then blocks replay XP duplication", () => {
    const start = createInitialProgressState("new");
    const afterLesson = completeLessonInState(
      start,
      "html-struktur-dokumen",
    ).nextState;

    const firstQuest = completeQuestInState(
      afterLesson,
      "quest-html-struktur-dokumen",
      "2026-11-27T10:05:00.000Z",
    );

    expect(firstQuest.outcome.alreadyCompleted).toBe(false);
    expect(firstQuest.outcome.xpAwarded).toBe(50);
    expect(firstQuest.outcome.achievementBonusXp).toBe(20);
    expect(firstQuest.outcome.totalXpAwarded).toBe(70);
    expect(firstQuest.nextState.totalXp).toBe(80);
    expect(firstQuest.outcome.newlyUnlockedAchievements.map((a) => a.id)).toEqual([
      "ach-first-step",
    ]);

    const replayQuest = completeQuestInState(
      firstQuest.nextState,
      "quest-html-struktur-dokumen",
    );
    expect(replayQuest.outcome.alreadyCompleted).toBe(true);
    expect(replayQuest.outcome.xpAwarded).toBe(0);
    expect(replayQuest.outcome.achievementBonusXp).toBe(0);
    expect(replayQuest.outcome.newlyUnlockedAchievements).toHaveLength(0);
    expect(replayQuest.nextState.totalXp).toBe(80);
    expect(replayQuest.nextState.history).toEqual(firstQuest.nextState.history);
  });
});

describe("world unlock across all 5 worlds and all 9 achievements", () => {
  it("unlocks Worlds 1 -> 5 sequentially as prerequisite quests finish and unlocks all 9 badges", () => {
    const newWorldProgress = computeWorldProgress([], []);
    expect(newWorldProgress.find((w) => w.worldSlug === "html-village")?.status).toBe(
      "available",
    );
    expect(newWorldProgress.find((w) => w.worldSlug === "css-workshop")?.status).toBe(
      "locked",
    );
    expect(newWorldProgress.find((w) => w.worldSlug === "layout-kingdom")?.status).toBe(
      "locked",
    );
    expect(newWorldProgress.find((w) => w.worldSlug === "responsive-city")?.status).toBe(
      "locked",
    );
    expect(newWorldProgress.find((w) => w.worldSlug === "creators-realm")?.status).toBe(
      "locked",
    );

    let state = createInitialProgressState("new");
    for (const q of HTML_VILLAGE_QUESTS) {
      state = completeQuestInState(state, q.slug).nextState;
    }

    let progress = computeWorldProgress(
      state.completedLessonSlugs,
      state.completedQuestSlugs,
    );
    expect(progress.find((w) => w.worldSlug === "html-village")?.status).toBe(
      "completed",
    );
    expect(progress.find((w) => w.worldSlug === "css-workshop")?.status).toBe(
      "available",
    );
    expect(progress.find((w) => w.worldSlug === "layout-kingdom")?.status).toBe(
      "locked",
    );

    for (const q of CSS_WORKSHOP_QUESTS) {
      state = completeQuestInState(state, q.slug).nextState;
    }

    progress = computeWorldProgress(
      state.completedLessonSlugs,
      state.completedQuestSlugs,
    );
    expect(progress.find((w) => w.worldSlug === "css-workshop")?.status).toBe(
      "completed",
    );
    expect(progress.find((w) => w.worldSlug === "layout-kingdom")?.status).toBe(
      "available",
    );
    expect(progress.find((w) => w.worldSlug === "responsive-city")?.status).toBe(
      "locked",
    );

    for (const q of LAYOUT_KINGDOM_QUESTS) {
      state = completeQuestInState(state, q.slug).nextState;
    }

    progress = computeWorldProgress(
      state.completedLessonSlugs,
      state.completedQuestSlugs,
    );
    expect(progress.find((w) => w.worldSlug === "layout-kingdom")?.status).toBe(
      "completed",
    );
    expect(progress.find((w) => w.worldSlug === "responsive-city")?.status).toBe(
      "available",
    );

    for (const q of RESPONSIVE_CITY_QUESTS) {
      state = completeQuestInState(state, q.slug).nextState;
    }

    progress = computeWorldProgress(
      state.completedLessonSlugs,
      state.completedQuestSlugs,
    );
    expect(progress.find((w) => w.worldSlug === "responsive-city")?.status).toBe(
      "completed",
    );
    expect(progress.find((w) => w.worldSlug === "creators-realm")?.status).toBe(
      "available",
    );

    for (const q of CREATORS_REALM_QUESTS) {
      state = completeQuestInState(state, q.slug).nextState;
    }

    progress = computeWorldProgress(
      state.completedLessonSlugs,
      state.completedQuestSlugs,
    );
    expect(progress.find((w) => w.worldSlug === "creators-realm")?.status).toBe(
      "completed",
    );

    const evaluated = evaluateAchievementStatuses(
      state.completedLessonSlugs,
      state.completedQuestSlugs,
      state.unlockedAchievements,
    );
    expect(evaluated).toHaveLength(9);
    expect(evaluated.every((e) => e.unlocked)).toBe(true);
  });
});

describe("profile sanitization & derived view consistency", () => {
  it("sanitizes unsafe angle brackets and validates minimum name length", () => {
    const start = createInitialProgressState("new");
    const updated = updatePlayerProfileInState(start, {
      displayName: "  <Budi>   Santoso  ",
      roleLabel: "<Master CSS>",
      bio: "Suka <script> belajar web.",
      avatarId: "coder-gold",
    });

    expect(updated.displayName).toBe("Budi Santoso");
    expect(updated.roleLabel).toBe("Master CSS");
    expect(updated.bio).toBe("Suka script belajar web.");
    expect(updated.avatarId).toBe("coder-gold");

    const rejectedTooShort = updatePlayerProfileInState(updated, {
      displayName: "A",
    });
    expect(rejectedTooShort.displayName).toBe("Budi Santoso");
  });

  it("derives consistent starter and active player views plus in-progress tracking", () => {
    const fresh = createInitialProgressState("new");
    const freshView = derivePlayerProfileView(fresh);
    expect(freshView.totalXp).toBe(0);
    expect(freshView.activeQuests).toHaveLength(0);
    expect(freshView.continueTarget.lessonSlug).toBe("html-struktur-dokumen");

    const active = createInitialProgressState("active");
    const activeView = derivePlayerProfileView(active);
    expect(activeView.totalXp).toBe(575);
    expect(activeView.completedQuestSlugs).toHaveLength(7);
    expect(activeView.recentAchievements).toHaveLength(5);
    expect(activeView.continueTarget.questSlug).toBe("quest-css-warna-tipografi");

    const startedLesson = markLessonInProgress(fresh, "html-struktur-dokumen");
    expect(startedLesson.inProgressLessonSlugs).toEqual([
      "html-struktur-dokumen",
    ]);
    const startedQuest = markQuestInProgress(
      startedLesson,
      "quest-html-struktur-dokumen",
    );
    expect(startedQuest.inProgressQuestSlugs).toEqual([
      "quest-html-struktur-dokumen",
    ]);
  });
});
