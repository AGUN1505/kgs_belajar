import type { WorldSlug } from "@/types/curriculum";
import type {
  AchievementIconName,
  LevelProgressInfo,
} from "@/types/gamification";
import type {
  PlayerAvatarId,
  PlayerProfilePatch,
  WorldProgressStatus,
} from "@/types/player";

export interface ApiUser {
  id: string;
  email: string;
  role: "LEARNER" | "ADMIN";
}

export interface ApiProfile {
  displayName: string;
  roleLabel: string;
  avatarId: PlayerAvatarId;
  bio: string;
  totalXp: number;
  levelInfo: LevelProgressInfo;
}

export interface ApiAuthMeResponse {
  authenticated: boolean;
  user: ApiUser | null;
  profile: ApiProfile | null;
}

export interface ApiAuthSessionResponse {
  user: ApiUser;
  profile: {
    displayName: string;
    roleLabel: string;
    avatarId: PlayerAvatarId;
    bio: string;
    totalXp: number;
    level: number;
  } | null;
}

export interface ApiUnlockedAchievement {
  id: string;
  code: string;
  slug: string;
  title: string;
  xpBonus: number;
  tone: string;
  iconName: string;
}

export interface ApiWorldSummary {
  slug: WorldSlug;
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
  accentTone: "primary" | "secondary" | "gold" | "purple";
  artworkSrc: string;
  artworkAlt: string;
  mapCoordinate: { x: number; y: number };
  status: WorldProgressStatus;
  completedChapters: number;
}

export interface ApiWorldChapter {
  order: number;
  title: string;
  topicTag: string;
  lessonSlug: string | null;
  questSlug: string | null;
  lessonCompleted: boolean;
  questCompleted: boolean;
}

export interface ApiWorldDetailResponse {
  world: ApiWorldSummary;
  chapters: ApiWorldChapter[];
}

export interface ApiProgressSummary {
  profile: ApiProfile;
  stats: {
    completedLessonsCount: number;
    completedQuestsCount: number;
    unlockedAchievementsCount: number;
    totalAchievementsCount: number;
  };
  completedLessonSlugs: string[];
  completedQuestSlugs: string[];
  inProgressQuestSlugs: string[];
  worldProgress: ApiWorldSummary[];
  recentAchievements: Array<{
    id: string;
    slug: string;
    title: string;
    criteriaText: string;
    xpBonus: number;
    tone: "primary" | "secondary" | "gold" | "purple";
    iconName: AchievementIconName;
    unlockedAt: string;
  }>;
  recentHistory: Array<{
    id: string;
    sourceType: "lesson" | "quest" | "achievement";
    sourceSlug: string;
    title: string;
    xpDelta: number;
    createdAt: string;
  }>;
}

export interface ApiHistoryResponse {
  items: Array<{
    id: string;
    sourceType: "lesson" | "quest" | "achievement";
    sourceSlug: string;
    title: string;
    xpDelta: number;
    createdAt: string;
  }>;
  nextCursor: string | null;
}

export interface ApiMergeGuestInput {
  completedLessonSlugs: string[];
  completedQuestSlugs: string[];
  drafts?: Array<{
    questSlug: string;
    htmlCode: string;
    cssCode: string;
  }>;
}

export interface ApiMergeGuestResponse {
  mergedLessons: number;
  mergedQuests: number;
  totalXpAwarded: number;
  newlyUnlockedAchievements: ApiUnlockedAchievement[];
  summary: ApiProgressSummary;
}

export interface ApiLessonDetailResponse {
  lesson: Record<string, unknown>;
  progressStatus: string;
}

export interface ApiCompleteLessonResponse {
  alreadyCompleted: boolean;
  xpAwarded: number;
  achievementBonusXp: number;
  totalXpAwarded: number;
  totalXp: number;
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
  newlyUnlockedAchievements: ApiUnlockedAchievement[];
}

export interface ApiQuestDetailResponse {
  quest: Record<string, unknown>;
  submission: {
    latestDraft: {
      htmlCode: string;
      cssCode: string;
      passed: boolean;
      updatedAt: string;
    } | null;
    passingSnapshot: {
      htmlCode: string;
      cssCode: string;
      submittedAt: string;
    } | null;
  };
}

export interface ApiSaveDraftResponse {
  draft: {
    id: string;
    htmlCode: string;
    cssCode: string;
    updatedAt: string;
  };
}

export interface ApiSubmitQuestInput {
  htmlCode: string;
  cssCode: string;
  allPassed: boolean;
  testResults: Array<{
    testCaseId: string;
    status: "passed" | "failed" | "error";
    actualSummary: string;
  }>;
}

export interface ApiSubmitQuestResponse {
  submissionId: string;
  passed: boolean;
  alreadyCompleted: boolean;
  xpAwarded: number;
  achievementBonusXp: number;
  totalXpAwarded: number;
  previousTotalXp: number;
  totalXp: number;
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
  newlyUnlockedAchievements: ApiUnlockedAchievement[];
  worldProgress: ApiWorldSummary[];
}

export interface ApiAchievementEntry {
  id: string;
  slug: string;
  title: string;
  description: string;
  criteriaText: string;
  xpBonus: number;
  tone: "primary" | "secondary" | "gold" | "purple";
  iconName: AchievementIconName;
  unlocked: boolean;
  unlockedAt: string | null;
  currentProgress: number;
  targetProgress: number;
}

interface RawApiEnvelope<T> {
  ok?: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, string[]>;
  };
}

/**
 * Error terstruktur dari client API `/api/v1/*` dengan status HTTP dan kode aplikasi.
 */
export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, string[]>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function isApiClientError(value: unknown): value is ApiClientError {
  return value instanceof ApiClientError;
}

async function requestApi<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError(
      0,
      "NETWORK_ERROR",
      "Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.",
    );
  }

  let payload: RawApiEnvelope<T> | null = null;
  try {
    payload = (await response.json()) as RawApiEnvelope<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.ok) {
    const code =
      payload?.error?.code ??
      (response.status === 401
        ? "UNAUTHORIZED"
        : response.status === 403
          ? "FORBIDDEN"
          : response.status === 404
            ? "NOT_FOUND"
            : response.status === 429
              ? "RATE_LIMITED"
              : "SERVER_ERROR");

    const message =
      payload?.error?.message ??
      (response.status >= 500
        ? "Terjadi gangguan pada server. Silakan coba lagi beberapa saat lagi."
        : "Permintaan gagal diproses oleh server.");

    throw new ApiClientError(
      response.status,
      code,
      message,
      payload?.error?.details,
    );
  }

  return payload.data as T;
}

// --- Auth Endpoints ---

export function authRegister(input: {
  email: string;
  password: string;
  displayName?: string;
}): Promise<ApiAuthSessionResponse> {
  return requestApi<ApiAuthSessionResponse>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function authLogin(input: {
  email: string;
  password: string;
}): Promise<ApiAuthSessionResponse> {
  return requestApi<ApiAuthSessionResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function authLogout(): Promise<{ loggedOut: boolean }> {
  return requestApi<{ loggedOut: boolean }>("/api/v1/auth/logout", {
    method: "POST",
  });
}

export function authMe(): Promise<ApiAuthMeResponse> {
  return requestApi<ApiAuthMeResponse>("/api/v1/auth/me", {
    method: "GET",
  });
}

// --- Profile & Progress Endpoints ---

export function getProfileApi(): Promise<{ user: ApiUser; profile: ApiProfile }> {
  return requestApi<{ user: ApiUser; profile: ApiProfile }>("/api/v1/profile", {
    method: "GET",
  });
}

export function patchProfileApi(
  patch: PlayerProfilePatch,
): Promise<{ profile: ApiProfile }> {
  return requestApi<{ profile: ApiProfile }>("/api/v1/profile", {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export function getProgressSummaryApi(): Promise<ApiProgressSummary> {
  return requestApi<ApiProgressSummary>("/api/v1/progress/summary", {
    method: "GET",
  });
}

export function getProgressHistoryApi(options?: {
  limit?: number;
  cursor?: string | null;
}): Promise<ApiHistoryResponse> {
  const params = new URLSearchParams();
  if (options?.limit) {
    params.set("limit", String(options.limit));
  }
  if (options?.cursor) {
    params.set("cursor", options.cursor);
  }
  const qs = params.toString();
  return requestApi<ApiHistoryResponse>(
    `/api/v1/progress/history${qs ? `?${qs}` : ""}`,
    { method: "GET" },
  );
}

export function mergeGuestProgressApi(
  payload: ApiMergeGuestInput,
): Promise<ApiMergeGuestResponse> {
  return requestApi<ApiMergeGuestResponse>("/api/v1/progress/merge-guest", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// --- Curriculum, Lesson, Quest & Achievements Endpoints ---

export function getWorldsApi(): Promise<{ worlds: ApiWorldSummary[] }> {
  return requestApi<{ worlds: ApiWorldSummary[] }>("/api/v1/worlds", {
    method: "GET",
  });
}

export function getWorldDetailApi(
  worldSlug: string,
): Promise<ApiWorldDetailResponse> {
  return requestApi<ApiWorldDetailResponse>(
    `/api/v1/worlds/${encodeURIComponent(worldSlug)}`,
    { method: "GET" },
  );
}

export function getLessonDetailApi(
  lessonSlug: string,
): Promise<ApiLessonDetailResponse> {
  return requestApi<ApiLessonDetailResponse>(
    `/api/v1/lessons/${encodeURIComponent(lessonSlug)}`,
    { method: "GET" },
  );
}

export function completeLessonApi(
  lessonSlug: string,
): Promise<ApiCompleteLessonResponse> {
  return requestApi<ApiCompleteLessonResponse>(
    `/api/v1/lessons/${encodeURIComponent(lessonSlug)}/complete`,
    { method: "POST" },
  );
}

export function getQuestDetailApi(
  questSlug: string,
): Promise<ApiQuestDetailResponse> {
  return requestApi<ApiQuestDetailResponse>(
    `/api/v1/quests/${encodeURIComponent(questSlug)}`,
    { method: "GET" },
  );
}

export function saveQuestDraftApi(
  questSlug: string,
  htmlCode: string,
  cssCode: string,
): Promise<ApiSaveDraftResponse> {
  return requestApi<ApiSaveDraftResponse>(
    `/api/v1/quests/${encodeURIComponent(questSlug)}/draft`,
    {
      method: "PUT",
      body: JSON.stringify({ htmlCode, cssCode }),
    },
  );
}

export function submitQuestApi(
  questSlug: string,
  payload: ApiSubmitQuestInput,
): Promise<ApiSubmitQuestResponse> {
  return requestApi<ApiSubmitQuestResponse>(
    `/api/v1/quests/${encodeURIComponent(questSlug)}/submit`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function getAchievementsApi(): Promise<{
  achievements: ApiAchievementEntry[];
}> {
  return requestApi<{ achievements: ApiAchievementEntry[] }>(
    "/api/v1/achievements",
    { method: "GET" },
  );
}

// --- Admin CMS Types & Endpoints (Fase 13 — role: ADMIN) ---

export type AdminPublishStatus = "DRAFT" | "PUBLISHED";

export interface AdminChapterOverview {
  id: string;
  worldId: string;
  order: number;
  title: string;
  topicTag: string;
  publishStatus: AdminPublishStatus;
  lesson: {
    id: string;
    slug: string;
    title: string;
    estimatedMinutes: number;
    xpReward: number;
    publishStatus: AdminPublishStatus;
    progressCount: number;
    updatedAt: string;
  } | null;
  quest: {
    id: string;
    slug: string;
    title: string;
    xpReward: number;
    publishStatus: AdminPublishStatus;
    testCaseCount: number;
    submissionCount: number;
    updatedAt: string;
  } | null;
}

export interface AdminWorldOverview {
  id: string;
  slug: string;
  order: number;
  name: string;
  subtitle: string;
  focusSummary: string;
  learningOutcome: string;
  topics: string[];
  xpTotal: number;
  landingStatus: "available" | "coming_soon";
  prerequisiteWorldSlug: string | null;
  prerequisiteText: string;
  accentTone: "primary" | "secondary" | "gold" | "purple";
  artworkSrc: string;
  artworkAlt: string;
  mapCoordinate: { x: number; y: number };
  publishStatus: AdminPublishStatus;
  updatedAt: string;
  chapters: AdminChapterOverview[];
}

export interface AdminLessonDetail {
  id: string;
  chapterId: string;
  slug: string;
  title: string;
  estimatedMinutes: number;
  xpReward: number;
  publishStatus: AdminPublishStatus;
  progressCount: number;
  updatedAt: string;
  world: { id: string; slug: string; name: string };
  chapterOrder: number;
  quest: { id: string; slug: string; title: string } | null;
  content: Record<string, unknown>;
}

export interface AdminQuestTestCase {
  id: string;
  codeId: string;
  order: number;
  title: string;
  description: string;
  category: "dom" | "style" | "responsive";
  viewportWidth: number | null;
  rule: Record<string, unknown>;
  failureHint: string;
}

export interface AdminQuestDetail {
  id: string;
  chapterId: string;
  slug: string;
  title: string;
  summary: string;
  xpReward: number;
  estimatedMinutes: number;
  previewTheme: "dark" | "light";
  scenarioTag: string;
  brief: string;
  starterHtml: string;
  starterCss: string;
  criteria: Array<{ id: string; label: string; detail: string }>;
  hints: string[];
  publishStatus: AdminPublishStatus;
  submissionCount: number;
  updatedAt: string;
  world: { id: string; slug: string; name: string };
  chapterOrder: number;
  lesson: { id: string; slug: string; title: string } | null;
  testCases: AdminQuestTestCase[];
}

export function getAdminWorldsApi(): Promise<{ worlds: AdminWorldOverview[] }> {
  return requestApi<{ worlds: AdminWorldOverview[] }>("/api/v1/admin/worlds", {
    method: "GET",
  });
}

export function createAdminWorldApi(
  payload: Record<string, unknown>,
): Promise<{ world: AdminWorldOverview }> {
  return requestApi<{ world: AdminWorldOverview }>("/api/v1/admin/worlds", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateAdminWorldApi(
  worldId: string,
  payload: Record<string, unknown>,
): Promise<{ world: AdminWorldOverview }> {
  return requestApi<{ world: AdminWorldOverview }>(
    `/api/v1/admin/worlds/${encodeURIComponent(worldId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function createAdminChapterApi(payload: {
  worldId: string;
  order: number;
  title: string;
  topicTag: string;
  publishStatus?: AdminPublishStatus;
}): Promise<{ chapter: Record<string, unknown> }> {
  return requestApi<{ chapter: Record<string, unknown> }>(
    "/api/v1/admin/chapters",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function updateAdminChapterApi(
  chapterId: string,
  payload: {
    order?: number;
    title?: string;
    topicTag?: string;
    publishStatus?: AdminPublishStatus;
  },
): Promise<{ chapter: Record<string, unknown> }> {
  return requestApi<{ chapter: Record<string, unknown> }>(
    `/api/v1/admin/chapters/${encodeURIComponent(chapterId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteAdminChapterApi(
  chapterId: string,
): Promise<{ deleted: boolean; chapterId: string }> {
  return requestApi<{ deleted: boolean; chapterId: string }>(
    `/api/v1/admin/chapters/${encodeURIComponent(chapterId)}`,
    {
      method: "DELETE",
    },
  );
}

export function getAdminLessonApi(
  lessonId: string,
): Promise<{ lesson: AdminLessonDetail }> {
  return requestApi<{ lesson: AdminLessonDetail }>(
    `/api/v1/admin/lessons/${encodeURIComponent(lessonId)}`,
    { method: "GET" },
  );
}

export function createAdminLessonApi(
  payload: Record<string, unknown>,
): Promise<{ lesson: AdminLessonDetail }> {
  return requestApi<{ lesson: AdminLessonDetail }>("/api/v1/admin/lessons", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateAdminLessonApi(
  lessonId: string,
  payload: Record<string, unknown>,
): Promise<{ lesson: AdminLessonDetail }> {
  return requestApi<{ lesson: AdminLessonDetail }>(
    `/api/v1/admin/lessons/${encodeURIComponent(lessonId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function getAdminQuestApi(
  questId: string,
): Promise<{ quest: AdminQuestDetail }> {
  return requestApi<{ quest: AdminQuestDetail }>(
    `/api/v1/admin/quests/${encodeURIComponent(questId)}`,
    { method: "GET" },
  );
}

export function createAdminQuestApi(
  payload: Record<string, unknown>,
): Promise<{ quest: AdminQuestDetail }> {
  return requestApi<{ quest: AdminQuestDetail }>("/api/v1/admin/quests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateAdminQuestApi(
  questId: string,
  payload: Record<string, unknown>,
): Promise<{ quest: AdminQuestDetail }> {
  return requestApi<{ quest: AdminQuestDetail }>(
    `/api/v1/admin/quests/${encodeURIComponent(questId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function publishAdminQuestApi(
  questId: string,
  publishStatus: AdminPublishStatus,
): Promise<{ quest: AdminQuestDetail }> {
  return requestApi<{ quest: AdminQuestDetail }>(
    `/api/v1/admin/quests/${encodeURIComponent(questId)}/publish`,
    {
      method: "POST",
      body: JSON.stringify({ publishStatus }),
    },
  );
}

export function createAdminTestCaseApi(
  questId: string,
  payload: Record<string, unknown>,
): Promise<{ testCase: AdminQuestTestCase }> {
  return requestApi<{ testCase: AdminQuestTestCase }>(
    `/api/v1/admin/quests/${encodeURIComponent(questId)}/test-cases`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function updateAdminTestCaseApi(
  tcId: string,
  payload: Record<string, unknown>,
): Promise<{ testCase: AdminQuestTestCase }> {
  return requestApi<{ testCase: AdminQuestTestCase }>(
    `/api/v1/admin/test-cases/${encodeURIComponent(tcId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteAdminTestCaseApi(
  tcId: string,
): Promise<{ deleted: boolean; testCaseId: string }> {
  return requestApi<{ deleted: boolean; testCaseId: string }>(
    `/api/v1/admin/test-cases/${encodeURIComponent(tcId)}`,
    {
      method: "DELETE",
    },
  );
}
