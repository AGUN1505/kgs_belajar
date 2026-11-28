import type { WorldSlug } from "./curriculum";
import type { UnlockedAchievement } from "./gamification";

export type PlayerAvatarId =
  | "coder-emerald"
  | "coder-sky"
  | "coder-gold"
  | "coder-purple";

export type WorldProgressStatus =
  | "completed"
  | "available"
  | "in_progress"
  | "locked";

export type QuestStatus = "not_started" | "in_progress" | "completed";

export type LessonProgressStatus = "not_started" | "in_progress" | "completed";

export type PlayerDashboardPresetId = "active" | "new";

export interface PlayerWorldProgress {
  worldSlug: WorldSlug;
  status: WorldProgressStatus;
  completedChapters: number;
  totalChapters: number;
}

export interface ActiveQuestSummary {
  questSlug: string;
  lessonSlug: string;
  worldSlug: WorldSlug;
  worldName: string;
  chapterOrder: number;
  title: string;
  objectiveSummary: string;
  xpReward: number;
  status: QuestStatus;
  estimatedMinutes: number;
}

export interface ContinueLessonTarget {
  lessonSlug: string;
  questSlug: string;
  worldSlug: WorldSlug;
  worldName: string;
  chapterOrder: number;
  lessonTitle: string;
  summary: string;
  xpReward: number;
  isFirstTimeStart: boolean;
}

export interface NextStepGuidance {
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
  badgeLabel: string;
}

export interface PlayerMockProfile {
  id: string;
  presetId: PlayerDashboardPresetId;
  displayName: string;
  roleLabel: string;
  avatarId: PlayerAvatarId;
  totalXp: number;
  completedLessonSlugs: readonly string[];
  completedQuestSlugs: readonly string[];
  worldProgress: readonly PlayerWorldProgress[];
  activeQuests: readonly ActiveQuestSummary[];
  recentAchievements: readonly UnlockedAchievement[];
  unlockedAchievementsCount?: number;
  continueTarget: ContinueLessonTarget;
  nextStep: NextStepGuidance;
}

export interface CompletionHistoryItem {
  id: string;
  kind: "lesson" | "quest" | "achievement";
  targetSlug: string;
  title: string;
  worldSlug?: WorldSlug;
  xpDelta: number;
  completedAtIso: string;
}

export interface PlayerProgressState {
  schemaVersion: 1;
  presetId: PlayerDashboardPresetId;
  displayName: string;
  roleLabel: string;
  avatarId: PlayerAvatarId;
  bio: string;
  completedLessonSlugs: readonly string[];
  completedQuestSlugs: readonly string[];
  inProgressLessonSlugs: readonly string[];
  inProgressQuestSlugs: readonly string[];
  unlockedAchievements: readonly UnlockedAchievement[];
  history: readonly CompletionHistoryItem[];
  totalXp: number;
}

export interface PlayerProfilePatch {
  displayName?: string;
  roleLabel?: string;
  avatarId?: PlayerAvatarId;
  bio?: string;
}
