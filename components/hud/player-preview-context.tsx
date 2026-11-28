"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { ACHIEVEMENTS } from "@/data/achievements";
import { ALL_LESSONS } from "@/data/lessons";
import { ALL_QUESTS } from "@/data/quests";
import { WORLDS } from "@/data/worlds";
import {
  authLogin,
  authLogout,
  authMe,
  authRegister,
  completeLessonApi,
  getProgressSummaryApi,
  isApiClientError,
  mergeGuestProgressApi,
  patchProfileApi,
  submitQuestApi,
  type ApiProgressSummary,
  type ApiUnlockedAchievement,
  type ApiUser,
} from "@/lib/api-client";
import { getLevelProgress } from "@/lib/gamification";
import {
  clearGuestProgressStorage,
  derivePlayerProfileView,
  dispatchCompleteLesson,
  dispatchCompleteQuest,
  dispatchMarkLessonStarted,
  dispatchMarkQuestStarted,
  dispatchResetGuestProgress,
  dispatchUpdateProfile,
  getGuestProgressPayloadForMerge,
  getProgressStoreSnapshot,
  getServerProgressStoreSnapshot,
  PROGRESS_SCHEMA_VERSION,
  saveGuestQuestDraft,
  subscribeProgressStore,
} from "@/lib/progress-store";
import type { WorldSlug } from "@/types/curriculum";
import type { QuestEvaluationReport } from "@/types/evaluator";
import type {
  AchievementIconName,
  AchievementItem,
  ProgressMutationResult,
  UnlockedAchievement,
} from "@/types/gamification";
import type {
  ActiveQuestSummary,
  CompletionHistoryItem,
  PlayerMockProfile,
  PlayerProfilePatch,
  PlayerProgressState,
  PlayerWorldProgress,
} from "@/types/player";

export type AuthSessionStatus = "loading" | "ready" | "error";
export type AuthPlayerMode = "authenticated" | "guest";

export interface GuestMergeNotice {
  mergedLessons: number;
  mergedQuests: number;
  totalXpAwarded: number;
}

export interface SubmitQuestProgressInput {
  questSlug: string;
  htmlCode: string;
  cssCode: string;
  report: QuestEvaluationReport;
}

interface PlayerPreviewContextValue {
  authStatus: AuthSessionStatus;
  mode: AuthPlayerMode;
  user: ApiUser | null;
  apiError: string | null;
  sessionExpired: boolean;
  lastMergeNotice: GuestMergeNotice | null;
  progressRevision: number;
  progressState: PlayerProgressState;
  profile: PlayerMockProfile;
  retrySync: () => Promise<void>;
  dismissSessionExpired: () => void;
  dismissMergeNotice: () => void;
  triggerSessionExpired: () => void;
  loginWithPassword: (input: {
    email: string;
    password: string;
  }) => Promise<void>;
  registerAccount: (input: {
    displayName: string;
    email: string;
    password: string;
  }) => Promise<void>;
  logoutAccount: () => Promise<void>;
  completeLessonProgress: (
    lessonSlug: string,
  ) => Promise<ProgressMutationResult>;
  submitQuestProgress: (
    input: SubmitQuestProgressInput,
  ) => Promise<ProgressMutationResult>;
  markLessonStarted: (lessonSlug: string) => void;
  markQuestStarted: (questSlug: string) => void;
  updateProfileInfo: (patch: PlayerProfilePatch) => Promise<void>;
  resetGuestProgress: () => void;
}

const PlayerPreviewContext = createContext<PlayerPreviewContextValue | null>(
  null,
);

function formatUnlockedAtId(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "Sudah diraih";
  }
  return `Diraih ${date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

function mapServerAchievements(
  items: readonly ApiUnlockedAchievement[],
): AchievementItem[] {
  const catalogById = new Map(ACHIEVEMENTS.map((item) => [item.id, item]));
  const allowedIcons = new Set<AchievementIconName>([
    "flag",
    "code",
    "palette",
    "award",
    "compass",
  ]);
  const allowedTones = new Set<AchievementItem["tone"]>([
    "primary",
    "secondary",
    "gold",
    "purple",
  ]);

  return items.map((item) => {
    const matched = catalogById.get(item.id);
    if (matched) {
      return matched;
    }
    return {
      id: item.id,
      slug: item.slug,
      title: item.title,
      description: "",
      criteriaText: "",
      xpBonus: item.xpBonus,
      tone: allowedTones.has(item.tone as AchievementItem["tone"])
        ? (item.tone as AchievementItem["tone"])
        : "gold",
      iconName: allowedIcons.has(item.iconName as AchievementIconName)
        ? (item.iconName as AchievementIconName)
        : "award",
    };
  });
}

function mapServerSummaryToView(
  userId: string,
  summary: ApiProgressSummary,
): {
  progressState: PlayerProgressState;
  profile: PlayerMockProfile;
} {
  const doneQuestSet = new Set(summary.completedQuestSlugs);
  const inProgressQuestSet = new Set(summary.inProgressQuestSlugs);

  const worldProgress: PlayerWorldProgress[] = summary.worldProgress.map(
    (w) => ({
      worldSlug: w.slug,
      status: w.status,
      completedChapters: w.completedChapters,
      totalChapters: w.chapterCount,
    }),
  );

  const unlockedWorldSlugs = new Set(
    worldProgress.filter((w) => w.status !== "locked").map((w) => w.worldSlug),
  );

  const openRemainingQuests = ALL_QUESTS.filter(
    (q) => unlockedWorldSlugs.has(q.worldSlug) && !doneQuestSet.has(q.slug),
  );

  const activeQuests: ActiveQuestSummary[] =
    summary.profile.totalXp === 0 &&
    summary.completedLessonSlugs.length === 0 &&
    summary.inProgressQuestSlugs.length === 0
      ? []
      : openRemainingQuests.slice(0, 2).map((q) => ({
          questSlug: q.slug,
          lessonSlug: q.lessonSlug,
          worldSlug: q.worldSlug,
          worldName: q.worldName,
          chapterOrder: q.chapterOrder,
          title: q.title,
          objectiveSummary: q.summary,
          xpReward: q.xpReward,
          status: inProgressQuestSet.has(q.slug) ? "in_progress" : "not_started",
          estimatedMinutes: q.estimatedMinutes,
        }));

  const targetQuest = openRemainingQuests[0] ?? ALL_QUESTS[ALL_QUESTS.length - 1];
  const targetLesson =
    ALL_LESSONS.find((l) => l.slug === targetQuest.lessonSlug) ?? ALL_LESSONS[0];
  const isFirstTimeStart =
    summary.completedLessonSlugs.length === 0 &&
    summary.completedQuestSlugs.length === 0;
  const allInitialComplete = openRemainingQuests.length === 0;

  const recentAchievements: UnlockedAchievement[] =
    summary.recentAchievements.map((ach) => ({
      achievementId: ach.id,
      unlockedAtLabel: formatUnlockedAtId(ach.unlockedAt),
    }));

  const history: CompletionHistoryItem[] = summary.recentHistory.map(
    (entry) => {
      let worldSlug: WorldSlug | undefined;
      if (entry.sourceType === "lesson") {
        worldSlug = ALL_LESSONS.find(
          (l) => l.slug === entry.sourceSlug,
        )?.worldSlug;
      } else if (entry.sourceType === "quest") {
        worldSlug = ALL_QUESTS.find(
          (q) => q.slug === entry.sourceSlug,
        )?.worldSlug;
      }
      return {
        id: entry.id,
        kind: entry.sourceType,
        targetSlug: entry.sourceSlug,
        title: entry.title,
        worldSlug,
        xpDelta: entry.xpDelta,
        completedAtIso: entry.createdAt,
      };
    },
  );

  const progressState: PlayerProgressState = {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    presetId: "new",
    displayName: summary.profile.displayName,
    roleLabel: summary.profile.roleLabel,
    avatarId: summary.profile.avatarId,
    bio: summary.profile.bio,
    completedLessonSlugs: summary.completedLessonSlugs,
    completedQuestSlugs: summary.completedQuestSlugs,
    inProgressLessonSlugs: [],
    inProgressQuestSlugs: summary.inProgressQuestSlugs,
    unlockedAchievements: recentAchievements,
    history,
    totalXp: summary.profile.totalXp,
  };

  const fallbackWorldList =
    worldProgress.length > 0
      ? worldProgress
      : WORLDS.map((w) => ({
          worldSlug: w.slug,
          status: w.slug === "html-village" ? ("available" as const) : ("locked" as const),
          completedChapters: 0,
          totalChapters: w.chapterCount,
        }));

  const profile: PlayerMockProfile = {
    id: userId,
    presetId: "new",
    displayName: summary.profile.displayName,
    roleLabel: summary.profile.roleLabel,
    avatarId: summary.profile.avatarId,
    totalXp: summary.profile.totalXp,
    completedLessonSlugs: summary.completedLessonSlugs,
    completedQuestSlugs: summary.completedQuestSlugs,
    worldProgress: fallbackWorldList,
    activeQuests,
    recentAchievements,
    unlockedAchievementsCount: summary.stats.unlockedAchievementsCount,
    continueTarget: {
      lessonSlug: targetLesson.slug,
      questSlug: targetQuest.slug,
      worldSlug: targetLesson.worldSlug,
      worldName: targetLesson.worldName,
      chapterOrder: targetLesson.chapterOrder,
      lessonTitle: targetLesson.title,
      summary: allInitialComplete
        ? "Seluruh 10 chapter HTML Village & CSS Workshop sudah dituntaskan. Kamu bisa mengulang playground atau memeriksa daftar achievement."
        : targetQuest.summary,
      xpReward: targetQuest.xpReward,
      isFirstTimeStart,
    },
    nextStep: allInitialComplete
      ? {
          title: "Semua Dunia Awal Selesai!",
          description:
            "Selamat! Kamu telah menyelesaikan seluruh materi & quest di HTML Village dan CSS Workshop. Lihat pencapaianmu di halaman Achievements.",
          actionLabel: "Lihat Achievements",
          actionHref: "/achievements",
          badgeLabel: "TUNTAS",
        }
      : isFirstTimeStart
        ? {
            title: "Mulai dari HTML Village Chapter 1",
            description:
              "Pelajari struktur dasar dokumen HTML bersama Mentor Aria lalu uji kodenya di Coding Playground untuk meraih +50 XP dan achievement pertama.",
            actionLabel: "Mulai Chapter 1",
            actionHref: "/lessons/html-struktur-dokumen",
            badgeLabel: "MULAI PETUALANGAN",
          }
        : {
            title: `Lanjutkan ke Chapter ${targetLesson.chapterOrder}: ${targetLesson.title}`,
            description: `${targetLesson.worldName} · Selesaikan materi dan quest untuk memperoleh +${targetQuest.xpReward} XP.`,
            actionLabel: `Buka Chapter ${targetLesson.chapterOrder}`,
            actionHref: `/lessons/${targetLesson.slug}`,
            badgeLabel: "REKOMENDASI",
          },
  };

  return { progressState, profile };
}

/**
 * Menyediakan state autentikasi server + fallback lokal khusus Mode Tamu
 * untuk HUD, Dashboard, World Map, Lesson, Playground, Achievements, dan Profile.
 */
export function PlayerPreviewProvider({ children }: { children: ReactNode }) {
  const guestProgressState = useSyncExternalStore(
    subscribeProgressStore,
    getProgressStoreSnapshot,
    getServerProgressStoreSnapshot,
  );

  const [authStatus, setAuthStatus] = useState<AuthSessionStatus>("loading");
  const [user, setUser] = useState<ApiUser | null>(null);
  const [serverSummary, setServerSummary] = useState<ApiProgressSummary | null>(
    null,
  );
  const [apiError, setApiError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [lastMergeNotice, setLastMergeNotice] =
    useState<GuestMergeNotice | null>(null);
  const [progressRevision, setProgressRevision] = useState(0);

  const mode: AuthPlayerMode = user && serverSummary ? "authenticated" : "guest";

  const triggerSessionExpired = useCallback(() => {
    setUser(null);
    setServerSummary(null);
    setSessionExpired(true);
    setAuthStatus("ready");
    setApiError(null);
    setProgressRevision((prev) => prev + 1);
  }, []);

  const syncFromServer = useCallback(async () => {
    setAuthStatus("loading");
    setApiError(null);

    try {
      const me = await authMe();
      if (!me.authenticated || !me.user) {
        setUser(null);
        setServerSummary(null);
        setAuthStatus("ready");
        return;
      }

      const summary = await getProgressSummaryApi();
      setUser(me.user);
      setServerSummary(summary);
      setSessionExpired(false);
      setAuthStatus("ready");
      setProgressRevision((prev) => prev + 1);
    } catch (err) {
      if (isApiClientError(err) && err.status === 401) {
        triggerSessionExpired();
        return;
      }
      setUser(null);
      setServerSummary(null);
      setAuthStatus("error");
      setApiError(
        err instanceof Error
          ? err.message
          : "Gagal menghubungi server. Silakan coba lagi.",
      );
    }
  }, [triggerSessionExpired]);

  useEffect(() => {
    let cancelled = false;

    async function runInitialSync() {
      try {
        const me = await authMe();
        if (cancelled) return;
        if (!me.authenticated || !me.user) {
          setUser(null);
          setServerSummary(null);
          setAuthStatus("ready");
          return;
        }

        const summary = await getProgressSummaryApi();
        if (cancelled) return;
        setUser(me.user);
        setServerSummary(summary);
        setSessionExpired(false);
        setAuthStatus("ready");
        setProgressRevision((prev) => prev + 1);
      } catch (err) {
        if (cancelled) return;
        if (isApiClientError(err) && err.status === 401) {
          triggerSessionExpired();
          return;
        }
        setUser(null);
        setServerSummary(null);
        setAuthStatus("error");
        setApiError(
          err instanceof Error
            ? err.message
            : "Gagal menghubungi server. Silakan coba lagi.",
        );
      }
    }

    void runInitialSync();
    return () => {
      cancelled = true;
    };
  }, [triggerSessionExpired]);

  const refreshServerSummary = useCallback(async () => {
    const summary = await getProgressSummaryApi();
    setServerSummary(summary);
    setProgressRevision((prev) => prev + 1);
  }, []);

  const mergeGuestIfPresent = useCallback(
    async (authedUser: ApiUser) => {
      const guestPayload = getGuestProgressPayloadForMerge();
      if (guestPayload) {
        const merged = await mergeGuestProgressApi(guestPayload);
        clearGuestProgressStorage();
        setUser(authedUser);
        setServerSummary(merged.summary);
        if (
          merged.mergedLessons > 0 ||
          merged.mergedQuests > 0 ||
          merged.totalXpAwarded > 0
        ) {
          setLastMergeNotice({
            mergedLessons: merged.mergedLessons,
            mergedQuests: merged.mergedQuests,
            totalXpAwarded: merged.totalXpAwarded,
          });
        }
      } else {
        const summary = await getProgressSummaryApi();
        setUser(authedUser);
        setServerSummary(summary);
        setLastMergeNotice(null);
      }

      setSessionExpired(false);
      setApiError(null);
      setAuthStatus("ready");
      setProgressRevision((prev) => prev + 1);
    },
    [],
  );

  const loginWithPassword = useCallback(
    async (input: { email: string; password: string }) => {
      const sessionData = await authLogin(input);
      await mergeGuestIfPresent(sessionData.user);
    },
    [mergeGuestIfPresent],
  );

  const registerAccount = useCallback(
    async (input: { displayName: string; email: string; password: string }) => {
      const sessionData = await authRegister(input);
      await mergeGuestIfPresent(sessionData.user);
    },
    [mergeGuestIfPresent],
  );

  const logoutAccount = useCallback(async () => {
    try {
      await authLogout();
    } catch {
      // Tetap bersihkan state client walau session server sudah tidak aktif
    }
    setUser(null);
    setServerSummary(null);
    setSessionExpired(false);
    setLastMergeNotice(null);
    setApiError(null);
    setAuthStatus("ready");
    setProgressRevision((prev) => prev + 1);
  }, []);

  const completeLessonProgress = useCallback(
    async (lessonSlug: string): Promise<ProgressMutationResult> => {
      if (mode === "authenticated") {
        try {
          const res = await completeLessonApi(lessonSlug);
          await refreshServerSummary();
          return {
            alreadyCompleted: res.alreadyCompleted,
            xpAwarded: res.xpAwarded,
            achievementBonusXp: res.achievementBonusXp,
            totalXpAwarded: res.totalXpAwarded,
            previousLevel: res.previousLevel,
            newLevel: res.newLevel,
            leveledUp: res.leveledUp,
            newlyUnlockedAchievements: mapServerAchievements(
              res.newlyUnlockedAchievements,
            ),
          };
        } catch (err) {
          if (isApiClientError(err) && err.status === 401) {
            triggerSessionExpired();
          }
          throw err;
        }
      }

      const outcome = dispatchCompleteLesson(lessonSlug);
      setProgressRevision((prev) => prev + 1);
      return outcome;
    },
    [mode, refreshServerSummary, triggerSessionExpired],
  );

  const submitQuestProgress = useCallback(
    async (
      input: SubmitQuestProgressInput,
    ): Promise<ProgressMutationResult> => {
      const passed = input.report.status === "passed";

      if (mode === "authenticated") {
        try {
          const res = await submitQuestApi(input.questSlug, {
            htmlCode: input.htmlCode,
            cssCode: input.cssCode,
            allPassed: passed,
            testResults: input.report.results.map((item) => ({
              testCaseId: item.testCaseId,
              status: item.status,
              actualSummary: item.actualSummary.slice(0, 240),
            })),
          });
          await refreshServerSummary();
          return {
            alreadyCompleted: res.alreadyCompleted,
            xpAwarded: res.xpAwarded,
            achievementBonusXp: res.achievementBonusXp,
            totalXpAwarded: res.totalXpAwarded,
            previousLevel: res.previousLevel,
            newLevel: res.newLevel,
            leveledUp: res.leveledUp,
            newlyUnlockedAchievements: mapServerAchievements(
              res.newlyUnlockedAchievements,
            ),
          };
        } catch (err) {
          if (isApiClientError(err) && err.status === 401) {
            triggerSessionExpired();
          }
          throw err;
        }
      }

      saveGuestQuestDraft(input.questSlug, input.htmlCode, input.cssCode);
      if (passed) {
        const outcome = dispatchCompleteQuest(input.questSlug);
        setProgressRevision((prev) => prev + 1);
        return outcome;
      }

      const currentLevel = getLevelProgress(guestProgressState.totalXp).level;
      return {
        alreadyCompleted: false,
        xpAwarded: 0,
        achievementBonusXp: 0,
        totalXpAwarded: 0,
        previousLevel: currentLevel,
        newLevel: currentLevel,
        leveledUp: false,
        newlyUnlockedAchievements: [],
      };
    },
    [
      guestProgressState.totalXp,
      mode,
      refreshServerSummary,
      triggerSessionExpired,
    ],
  );

  const markLessonStarted = useCallback(
    (lessonSlug: string) => {
      if (mode === "guest") {
        dispatchMarkLessonStarted(lessonSlug);
      }
    },
    [mode],
  );

  const markQuestStarted = useCallback(
    (questSlug: string) => {
      if (mode === "guest") {
        dispatchMarkQuestStarted(questSlug);
      }
    },
    [mode],
  );

  const updateProfileInfo = useCallback(
    async (patch: PlayerProfilePatch) => {
      if (mode === "authenticated") {
        try {
          await patchProfileApi(patch);
          await refreshServerSummary();
          return;
        } catch (err) {
          if (isApiClientError(err) && err.status === 401) {
            triggerSessionExpired();
          }
          throw err;
        }
      }
      dispatchUpdateProfile(patch);
    },
    [mode, refreshServerSummary, triggerSessionExpired],
  );

  const resetGuestProgress = useCallback(() => {
    if (mode === "guest") {
      dispatchResetGuestProgress();
      setProgressRevision((prev) => prev + 1);
    }
  }, [mode]);

  const mappedView = useMemo(() => {
    if (user && serverSummary) {
      return mapServerSummaryToView(user.id, serverSummary);
    }
    return {
      progressState: guestProgressState,
      profile: derivePlayerProfileView(guestProgressState),
    };
  }, [guestProgressState, serverSummary, user]);

  const dismissSessionExpired = useCallback(() => setSessionExpired(false), []);
  const dismissMergeNotice = useCallback(() => setLastMergeNotice(null), []);

  const value = useMemo<PlayerPreviewContextValue>(
    () => ({
      authStatus,
      mode,
      user,
      apiError,
      sessionExpired,
      lastMergeNotice,
      progressRevision,
      progressState: mappedView.progressState,
      profile: mappedView.profile,
      retrySync: syncFromServer,
      dismissSessionExpired,
      dismissMergeNotice,
      triggerSessionExpired,
      loginWithPassword,
      registerAccount,
      logoutAccount,
      completeLessonProgress,
      submitQuestProgress,
      markLessonStarted,
      markQuestStarted,
      updateProfileInfo,
      resetGuestProgress,
    }),
    [
      apiError,
      authStatus,
      completeLessonProgress,
      dismissMergeNotice,
      dismissSessionExpired,
      lastMergeNotice,
      loginWithPassword,
      logoutAccount,
      mappedView.profile,
      mappedView.progressState,
      markLessonStarted,
      markQuestStarted,
      mode,
      progressRevision,
      registerAccount,
      resetGuestProgress,
      sessionExpired,
      submitQuestProgress,
      syncFromServer,
      triggerSessionExpired,
      updateProfileInfo,
      user,
    ],
  );

  return (
    <PlayerPreviewContext.Provider value={value}>
      {children}
    </PlayerPreviewContext.Provider>
  );
}

export function usePlayerPreview(): PlayerPreviewContextValue {
  const ctx = useContext(PlayerPreviewContext);
  if (!ctx) {
    throw new Error(
      "usePlayerPreview harus digunakan di dalam PlayerPreviewProvider",
    );
  }
  return ctx;
}

export const useAuthSession = usePlayerPreview;
