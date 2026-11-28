import { XP_REWARDS } from "@/data/gamification-config";
import { ALL_LESSONS } from "@/data/lessons";
import { ALL_QUESTS } from "@/data/quests";
import { WORLDS } from "@/data/worlds";
import {
  computeWorldProgress,
  evaluateAchievementStatuses,
  getLevelProgress,
} from "@/lib/gamification";
import type { AchievementItem, ProgressMutationResult, UnlockedAchievement } from "@/types/gamification";
import type {
  ActiveQuestSummary,
  CompletionHistoryItem,
  PlayerAvatarId,
  PlayerDashboardPresetId,
  PlayerMockProfile,
  PlayerProfilePatch,
  PlayerProgressState,
} from "@/types/player";

export const PROGRESS_STORAGE_KEY = "kgs_frontend_progress_v1";
export const GUEST_DRAFTS_STORAGE_KEY = "kgs_guest_drafts_v1";
export const PROGRESS_SCHEMA_VERSION = 1 as const;

export interface GuestQuestDraft {
  questSlug: string;
  htmlCode: string;
  cssCode: string;
  updatedAtIso: string;
}

export interface GuestMergePayload {
  completedLessonSlugs: string[];
  completedQuestSlugs: string[];
  drafts: Array<{
    questSlug: string;
    htmlCode: string;
    cssCode: string;
  }>;
}

const ALLOWED_AVATAR_IDS = new Set<PlayerAvatarId>([
  "coder-emerald",
  "coder-sky",
  "coder-gold",
  "coder-purple",
]);

function sanitizeProfileText(input: string, maxLen: number): string {
  return input.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, maxLen);
}

/**
 * Menjalankan penyegaran achievement baru dan menambah bonus XP secara deterministik.
 */
function unlockNewlyEarnedAchievements(options: {
  completedLessonSlugs: readonly string[];
  completedQuestSlugs: readonly string[];
  existingUnlocked: readonly UnlockedAchievement[];
  nowIso: string;
}): {
  unlockedAchievements: UnlockedAchievement[];
  newlyUnlocked: AchievementItem[];
  bonusXp: number;
  historyItems: CompletionHistoryItem[];
} {
  const { completedLessonSlugs, completedQuestSlugs, existingUnlocked, nowIso } =
    options;

  const existingIds = new Set(existingUnlocked.map((u) => u.achievementId));
  const evaluated = evaluateAchievementStatuses(
    completedLessonSlugs,
    completedQuestSlugs,
    existingUnlocked,
  );

  const newlyUnlocked: AchievementItem[] = [];
  const nextUnlocked = [...existingUnlocked];
  const historyItems: CompletionHistoryItem[] = [];
  let bonusXp = 0;

  for (const entry of evaluated) {
    const criteriaReached = entry.currentProgress >= entry.targetProgress;
    if (criteriaReached && !existingIds.has(entry.item.id)) {
      newlyUnlocked.push(entry.item);
      bonusXp += entry.item.xpBonus;
      nextUnlocked.unshift({
        achievementId: entry.item.id,
        unlockedAtLabel: "Baru diraih di sesi ini",
      });
      historyItems.unshift({
        id: `achievement:${entry.item.id}`,
        kind: "achievement",
        targetSlug: entry.item.id,
        title: `Achievement: ${entry.item.title}`,
        xpDelta: entry.item.xpBonus,
        completedAtIso: nowIso,
      });
    }
  }

  return {
    unlockedAchievements: nextUnlocked,
    newlyUnlocked,
    bonusXp,
    historyItems,
  };
}

/**
 * Menandai lesson berstatus sedang dipelajari (idempotent).
 */
export function markLessonInProgress(
  state: PlayerProgressState,
  lessonSlug: string,
): PlayerProgressState {
  if (
    state.completedLessonSlugs.includes(lessonSlug) ||
    state.inProgressLessonSlugs.includes(lessonSlug)
  ) {
    return state;
  }
  return {
    ...state,
    inProgressLessonSlugs: [...state.inProgressLessonSlugs, lessonSlug],
  };
}

/**
 * Menandai quest berstatus sedang dikerjakan (idempotent).
 */
export function markQuestInProgress(
  state: PlayerProgressState,
  questSlug: string,
): PlayerProgressState {
  if (
    state.completedQuestSlugs.includes(questSlug) ||
    state.inProgressQuestSlugs.includes(questSlug)
  ) {
    return state;
  }
  return {
    ...state,
    inProgressQuestSlugs: [...state.inProgressQuestSlugs, questSlug],
  };
}

/**
 * Menyelesaikan lesson dengan guard idempotency agar penyelesaian ulang tidak menggandakan XP.
 */
export function completeLessonInState(
  state: PlayerProgressState,
  lessonSlug: string,
  nowIso = new Date().toISOString(),
): {
  nextState: PlayerProgressState;
  outcome: ProgressMutationResult;
} {
  const prevLevel = getLevelProgress(state.totalXp).level;
  if (state.completedLessonSlugs.includes(lessonSlug)) {
    return {
      nextState: state,
      outcome: {
        alreadyCompleted: true,
        xpAwarded: 0,
        achievementBonusXp: 0,
        totalXpAwarded: 0,
        previousLevel: prevLevel,
        newLevel: prevLevel,
        leveledUp: false,
        newlyUnlockedAchievements: [],
      },
    };
  }

  const lesson = ALL_LESSONS.find((item) => item.slug === lessonSlug);
  const xpAwarded = XP_REWARDS.lessonComplete;
  const completedLessonSlugs = [...state.completedLessonSlugs, lessonSlug];
  const inProgressLessonSlugs = state.inProgressLessonSlugs.filter(
    (slug) => slug !== lessonSlug,
  );

  const achResult = unlockNewlyEarnedAchievements({
    completedLessonSlugs,
    completedQuestSlugs: state.completedQuestSlugs,
    existingUnlocked: state.unlockedAchievements,
    nowIso,
  });

  const totalXpAwarded = xpAwarded + achResult.bonusXp;
  const totalXp = state.totalXp + totalXpAwarded;
  const newLevel = getLevelProgress(totalXp).level;

  const lessonHistoryEntry: CompletionHistoryItem = {
    id: `lesson:${lessonSlug}`,
    kind: "lesson",
    targetSlug: lessonSlug,
    title: lesson ? `Materi: ${lesson.title}` : `Materi: ${lessonSlug}`,
    worldSlug: lesson?.worldSlug,
    xpDelta: xpAwarded,
    completedAtIso: nowIso,
  };

  const nextState: PlayerProgressState = {
    ...state,
    completedLessonSlugs,
    inProgressLessonSlugs,
    unlockedAchievements: achResult.unlockedAchievements,
    history: [...achResult.historyItems, lessonHistoryEntry, ...state.history],
    totalXp,
  };

  return {
    nextState,
    outcome: {
      alreadyCompleted: false,
      xpAwarded,
      achievementBonusXp: achResult.bonusXp,
      totalXpAwarded,
      previousLevel: prevLevel,
      newLevel,
      leveledUp: newLevel > prevLevel,
      newlyUnlockedAchievements: achResult.newlyUnlocked,
    },
  };
}

/**
 * Menyelesaikan quest setelah lulus evaluator dengan guard idempotency dan pembukaan achievement otomatis.
 */
export function completeQuestInState(
  state: PlayerProgressState,
  questSlug: string,
  nowIso = new Date().toISOString(),
): {
  nextState: PlayerProgressState;
  outcome: ProgressMutationResult;
} {
  const prevLevel = getLevelProgress(state.totalXp).level;
  if (state.completedQuestSlugs.includes(questSlug)) {
    return {
      nextState: state,
      outcome: {
        alreadyCompleted: true,
        xpAwarded: 0,
        achievementBonusXp: 0,
        totalXpAwarded: 0,
        previousLevel: prevLevel,
        newLevel: prevLevel,
        leveledUp: false,
        newlyUnlockedAchievements: [],
      },
    };
  }

  const quest = ALL_QUESTS.find((item) => item.slug === questSlug);
  const xpAwarded = quest?.xpReward ?? XP_REWARDS.questComplete;
  const completedQuestSlugs = [...state.completedQuestSlugs, questSlug];
  const inProgressQuestSlugs = state.inProgressQuestSlugs.filter(
    (slug) => slug !== questSlug,
  );

  const achResult = unlockNewlyEarnedAchievements({
    completedLessonSlugs: state.completedLessonSlugs,
    completedQuestSlugs,
    existingUnlocked: state.unlockedAchievements,
    nowIso,
  });

  const totalXpAwarded = xpAwarded + achResult.bonusXp;
  const totalXp = state.totalXp + totalXpAwarded;
  const newLevel = getLevelProgress(totalXp).level;

  const questHistoryEntry: CompletionHistoryItem = {
    id: `quest:${questSlug}`,
    kind: "quest",
    targetSlug: questSlug,
    title: quest ? `Quest: ${quest.title}` : `Quest: ${questSlug}`,
    worldSlug: quest?.worldSlug,
    xpDelta: xpAwarded,
    completedAtIso: nowIso,
  };

  const nextState: PlayerProgressState = {
    ...state,
    completedQuestSlugs,
    inProgressQuestSlugs,
    unlockedAchievements: achResult.unlockedAchievements,
    history: [...achResult.historyItems, questHistoryEntry, ...state.history],
    totalXp,
  };

  return {
    nextState,
    outcome: {
      alreadyCompleted: false,
      xpAwarded,
      achievementBonusXp: achResult.bonusXp,
      totalXpAwarded,
      previousLevel: prevLevel,
      newLevel,
      leveledUp: newLevel > prevLevel,
      newlyUnlockedAchievements: achResult.newlyUnlocked,
    },
  };
}

/**
 * Memperbarui informasi profil pemain dengan sanitasi teks & validasi avatar aman.
 */
export function updatePlayerProfileInState(
  state: PlayerProgressState,
  patch: PlayerProfilePatch,
): PlayerProgressState {
  const nextDisplayName =
    patch.displayName !== undefined
      ? sanitizeProfileText(patch.displayName, 32)
      : state.displayName;
  const nextRoleLabel =
    patch.roleLabel !== undefined
      ? sanitizeProfileText(patch.roleLabel, 36)
      : state.roleLabel;
  const nextBio =
    patch.bio !== undefined
      ? sanitizeProfileText(patch.bio, 160)
      : state.bio;
  const nextAvatar =
    patch.avatarId && ALLOWED_AVATAR_IDS.has(patch.avatarId)
      ? patch.avatarId
      : state.avatarId;

  return {
    ...state,
    displayName: nextDisplayName.length >= 2 ? nextDisplayName : state.displayName,
    roleLabel: nextRoleLabel.length >= 1 ? nextRoleLabel : state.roleLabel,
    bio: nextBio,
    avatarId: nextAvatar,
  };
}

const ACTIVE_SEED_STEPS = [
  { kind: "lesson" as const, slug: "html-struktur-dokumen", iso: "2026-11-26T08:10:00.000Z" },
  { kind: "quest" as const, slug: "quest-html-struktur-dokumen", iso: "2026-11-26T08:25:00.000Z" },
  { kind: "lesson" as const, slug: "html-heading-paragraf", iso: "2026-11-26T09:05:00.000Z" },
  { kind: "quest" as const, slug: "quest-html-heading-paragraf", iso: "2026-11-26T09:20:00.000Z" },
  { kind: "lesson" as const, slug: "html-link-gambar", iso: "2026-11-26T10:15:00.000Z" },
  { kind: "quest" as const, slug: "quest-html-link-gambar", iso: "2026-11-26T10:35:00.000Z" },
  { kind: "lesson" as const, slug: "html-list", iso: "2026-11-26T11:10:00.000Z" },
  { kind: "quest" as const, slug: "quest-html-list", iso: "2026-11-26T11:30:00.000Z" },
  { kind: "lesson" as const, slug: "html-semantik-dasar", iso: "2026-11-26T13:05:00.000Z" },
  { kind: "quest" as const, slug: "quest-html-semantik-dasar", iso: "2026-11-26T13:25:00.000Z" },
  { kind: "lesson" as const, slug: "css-menghubungkan-css", iso: "2026-11-27T08:05:00.000Z" },
  { kind: "quest" as const, slug: "quest-css-menghubungkan-css", iso: "2026-11-27T08:20:00.000Z" },
  { kind: "lesson" as const, slug: "css-selector-dasar", iso: "2026-11-27T09:00:00.000Z" },
  { kind: "quest" as const, slug: "quest-css-selector-dasar", iso: "2026-11-27T09:25:00.000Z" },
];

/**
 * Menghasilkan state awal deterministik untuk preset pemain aktif (575 XP / Level 3) atau baru (0 XP / Level 1).
 */
export function createInitialProgressState(
  presetId: PlayerDashboardPresetId,
): PlayerProgressState {
  if (presetId === "new") {
    return {
      schemaVersion: PROGRESS_SCHEMA_VERSION,
      presetId: "new",
      displayName: "Pemula Baru",
      roleLabel: "Petualang Pemula",
      avatarId: "coder-sky",
      bio: "Baru memulai petualangan membangun halaman web dengan HTML dan CSS.",
      completedLessonSlugs: [],
      completedQuestSlugs: [],
      inProgressLessonSlugs: [],
      inProgressQuestSlugs: [],
      unlockedAchievements: [],
      history: [],
      totalXp: 0,
    };
  }

  let state: PlayerProgressState = {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    presetId: "active",
    displayName: "Petualang Kode",
    roleLabel: "Penjelajah CSS",
    avatarId: "coder-emerald",
    bio: "Menjelajahi HTML Village dan merakit tampilan di CSS Workshop.",
    completedLessonSlugs: [],
    completedQuestSlugs: [],
    inProgressLessonSlugs: [],
    inProgressQuestSlugs: ["quest-css-warna-tipografi"],
    unlockedAchievements: [],
    history: [],
    totalXp: 0,
  };

  for (const step of ACTIVE_SEED_STEPS) {
    state =
      step.kind === "lesson"
        ? completeLessonInState(state, step.slug, step.iso).nextState
        : completeQuestInState(state, step.slug, step.iso).nextState;
  }

  return state;
}

/**
 * Menurunkan ringkasan dashboard/peta dunia secara dinamis dari PlayerProgressState terpusat.
 */
export function derivePlayerProfileView(
  state: PlayerProgressState,
): PlayerMockProfile {
  const worldProgress = computeWorldProgress(
    state.completedLessonSlugs,
    state.completedQuestSlugs,
  );
  const unlockedWorldSlugs = new Set(
    worldProgress
      .filter((w) => w.status !== "locked")
      .map((w) => w.worldSlug),
  );
  const doneQuestSet = new Set(state.completedQuestSlugs);
  const inProgressQuestSet = new Set(state.inProgressQuestSlugs);

  const openRemainingQuests = ALL_QUESTS.filter(
    (q) => unlockedWorldSlugs.has(q.worldSlug) && !doneQuestSet.has(q.slug),
  );

  const activeQuests: ActiveQuestSummary[] =
    state.totalXp === 0 &&
    state.completedLessonSlugs.length === 0 &&
    state.inProgressQuestSlugs.length === 0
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
    state.completedLessonSlugs.length === 0 &&
    state.completedQuestSlugs.length === 0;
  const allInitialComplete = openRemainingQuests.length === 0;

  return {
    id: `local-${state.presetId}`,
    presetId: state.presetId,
    displayName: state.displayName,
    roleLabel: state.roleLabel,
    avatarId: state.avatarId,
    totalXp: state.totalXp,
    completedLessonSlugs: state.completedLessonSlugs,
    completedQuestSlugs: state.completedQuestSlugs,
    worldProgress,
    activeQuests,
    recentAchievements: state.unlockedAchievements,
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
}

// --- Client External Store (React 19 useSyncExternalStore) ---

const SERVER_PROGRESS_SNAPSHOT: PlayerProgressState =
  createInitialProgressState("new");

let cachedClientSnapshot: PlayerProgressState | null = null;
let storageListenerAttached = false;
const listeners = new Set<() => void>();

function isValidPersistedState(raw: unknown): raw is PlayerProgressState {
  if (!raw || typeof raw !== "object") {
    return false;
  }
  const candidate = raw as Partial<PlayerProgressState>;
  return (
    candidate.schemaVersion === PROGRESS_SCHEMA_VERSION &&
    typeof candidate.displayName === "string" &&
    typeof candidate.roleLabel === "string" &&
    typeof candidate.avatarId === "string" &&
    ALLOWED_AVATAR_IDS.has(candidate.avatarId as PlayerAvatarId) &&
    typeof candidate.totalXp === "number" &&
    Number.isFinite(candidate.totalXp) &&
    candidate.totalXp >= 0 &&
    Array.isArray(candidate.completedLessonSlugs) &&
    Array.isArray(candidate.completedQuestSlugs) &&
    Array.isArray(candidate.unlockedAchievements) &&
    Array.isArray(candidate.history)
  );
}

function readFromLocalStorage(): PlayerProgressState {
  if (typeof window === "undefined") {
    return SERVER_PROGRESS_SNAPSHOT;
  }
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      return createInitialProgressState("new");
    }
    const parsed: unknown = JSON.parse(raw);
    if (isValidPersistedState(parsed)) {
      return {
        ...parsed,
        bio: typeof parsed.bio === "string" ? parsed.bio : "",
        inProgressLessonSlugs: Array.isArray(parsed.inProgressLessonSlugs)
          ? parsed.inProgressLessonSlugs
          : [],
        inProgressQuestSlugs: Array.isArray(parsed.inProgressQuestSlugs)
          ? parsed.inProgressQuestSlugs
          : [],
      };
    }
  } catch {
    // Abaikan storage error atau JSON rusak dan gunakan state tamu bersih (0 XP)
  }
  return createInitialProgressState("new");
}

function persistToLocalStorage(state: PlayerProgressState): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Abaikan QuotaExceededError / storage blocked pada mode privat browser
  }
}

function emitStoreChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

function commitClientState(nextState: PlayerProgressState): void {
  cachedClientSnapshot = nextState;
  persistToLocalStorage(nextState);
  emitStoreChange();
}

export function getServerProgressStoreSnapshot(): PlayerProgressState {
  return SERVER_PROGRESS_SNAPSHOT;
}

export function getProgressStoreSnapshot(): PlayerProgressState {
  if (typeof window === "undefined") {
    return SERVER_PROGRESS_SNAPSHOT;
  }
  if (cachedClientSnapshot === null) {
    cachedClientSnapshot = readFromLocalStorage();
  }
  return cachedClientSnapshot;
}

export function subscribeProgressStore(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window !== "undefined" && !storageListenerAttached) {
    storageListenerAttached = true;
    window.addEventListener("storage", (event) => {
      if (event.key === PROGRESS_STORAGE_KEY) {
        cachedClientSnapshot = readFromLocalStorage();
        emitStoreChange();
      }
    });
  }

  return () => {
    listeners.delete(listener);
  };
}

export function dispatchCompleteLesson(lessonSlug: string): ProgressMutationResult {
  const current = getProgressStoreSnapshot();
  const { nextState, outcome } = completeLessonInState(current, lessonSlug);
  if (nextState !== current) {
    commitClientState(nextState);
  }
  return outcome;
}

export function dispatchCompleteQuest(questSlug: string): ProgressMutationResult {
  const current = getProgressStoreSnapshot();
  const { nextState, outcome } = completeQuestInState(current, questSlug);
  if (nextState !== current) {
    commitClientState(nextState);
  }
  return outcome;
}

export function dispatchMarkLessonStarted(lessonSlug: string): void {
  const current = getProgressStoreSnapshot();
  const nextState = markLessonInProgress(current, lessonSlug);
  if (nextState !== current) {
    commitClientState(nextState);
  }
}

export function dispatchMarkQuestStarted(questSlug: string): void {
  const current = getProgressStoreSnapshot();
  const nextState = markQuestInProgress(current, questSlug);
  if (nextState !== current) {
    commitClientState(nextState);
  }
}

export function dispatchUpdateProfile(patch: PlayerProfilePatch): void {
  const current = getProgressStoreSnapshot();
  const nextState = updatePlayerProfileInState(current, patch);
  if (nextState !== current) {
    commitClientState(nextState);
  }
}

export function dispatchSwitchPreset(presetId: PlayerDashboardPresetId): void {
  const nextState = createInitialProgressState(presetId);
  commitClientState(nextState);
}

// --- Guest Quest Drafts & Merge Helpers (Mode Tamu Fase 12) ---

function readGuestDraftMap(): Record<string, GuestQuestDraft> {
  if (typeof window === "undefined") {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(GUEST_DRAFTS_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const entries: Record<string, GuestQuestDraft> = {};
    for (const [slug, val] of Object.entries(parsed)) {
      if (
        val &&
        typeof val === "object" &&
        typeof (val as Partial<GuestQuestDraft>).htmlCode === "string" &&
        typeof (val as Partial<GuestQuestDraft>).cssCode === "string"
      ) {
        entries[slug] = {
          questSlug: slug,
          htmlCode: (val as GuestQuestDraft).htmlCode,
          cssCode: (val as GuestQuestDraft).cssCode,
          updatedAtIso:
            typeof (val as Partial<GuestQuestDraft>).updatedAtIso === "string"
              ? (val as GuestQuestDraft).updatedAtIso
              : "",
        };
      }
    }
    return entries;
  } catch {
    return {};
  }
}

export function getGuestQuestDraft(questSlug: string): GuestQuestDraft | null {
  const map = readGuestDraftMap();
  return map[questSlug] ?? null;
}

export function saveGuestQuestDraft(
  questSlug: string,
  htmlCode: string,
  cssCode: string,
): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    const map = readGuestDraftMap();
    map[questSlug] = {
      questSlug,
      htmlCode,
      cssCode,
      updatedAtIso: new Date().toISOString(),
    };
    window.localStorage.setItem(GUEST_DRAFTS_STORAGE_KEY, JSON.stringify(map));
    cachedGuestDraftsJson = null;
    emitStoreChange();
  } catch {
    // Abaikan storage error di mode privat browser
  }
}

export function getGuestProgressPayloadForMerge(): GuestMergePayload | null {
  if (typeof window === "undefined") {
    return null;
  }
  const state = readFromLocalStorage();
  const drafts = Object.values(readGuestDraftMap()).map((d) => ({
    questSlug: d.questSlug,
    htmlCode: d.htmlCode,
    cssCode: d.cssCode,
  }));

  if (
    state.completedLessonSlugs.length === 0 &&
    state.completedQuestSlugs.length === 0 &&
    drafts.length === 0
  ) {
    return null;
  }

  return {
    completedLessonSlugs: [...state.completedLessonSlugs],
    completedQuestSlugs: [...state.completedQuestSlugs],
    drafts,
  };
}

export function clearGuestProgressStorage(): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
      window.localStorage.removeItem(GUEST_DRAFTS_STORAGE_KEY);
    } catch {
      // Abaikan storage error
    }
  }
  cachedClientSnapshot = createInitialProgressState("new");
  cachedGuestDraftsJson = null;
  cachedGuestDraftsSnapshot = SERVER_EMPTY_GUEST_DRAFTS;
  emitStoreChange();
}

export function dispatchResetGuestProgress(): void {
  clearGuestProgressStorage();
}

const SERVER_EMPTY_GUEST_DRAFTS: readonly GuestQuestDraft[] = [];
let cachedGuestDraftsJson: string | null = null;
let cachedGuestDraftsSnapshot: readonly GuestQuestDraft[] =
  SERVER_EMPTY_GUEST_DRAFTS;

export function getServerGuestDraftsSnapshot(): readonly GuestQuestDraft[] {
  return SERVER_EMPTY_GUEST_DRAFTS;
}

export function getGuestDraftsSnapshot(): readonly GuestQuestDraft[] {
  if (typeof window === "undefined") {
    return SERVER_EMPTY_GUEST_DRAFTS;
  }
  try {
    const raw = window.localStorage.getItem(GUEST_DRAFTS_STORAGE_KEY);
    if (!raw) {
      cachedGuestDraftsJson = null;
      cachedGuestDraftsSnapshot = SERVER_EMPTY_GUEST_DRAFTS;
      return cachedGuestDraftsSnapshot;
    }
    if (raw === cachedGuestDraftsJson) {
      return cachedGuestDraftsSnapshot;
    }
    cachedGuestDraftsJson = raw;
    cachedGuestDraftsSnapshot = Object.values(readGuestDraftMap());
    return cachedGuestDraftsSnapshot;
  } catch {
    return SERVER_EMPTY_GUEST_DRAFTS;
  }
}

// Re-export agar test atau selector dapat mengakses katalog dunia jika diperlukan.
export { WORLDS };
