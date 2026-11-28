export interface LevelThreshold {
  level: number;
  minXp: number;
  title: string;
}

export interface LevelProgressInfo {
  level: number;
  levelTitle: string;
  totalXp: number;
  currentLevelMinXp: number;
  nextLevelMinXp: number;
  xpIntoLevel: number;
  xpNeededForNextLevel: number;
  xpRemaining: number;
  progressPercent: number;
  isMaxLevel: boolean;
}

export type AchievementIconName = "flag" | "code" | "palette" | "award" | "compass";

export interface AchievementItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  criteriaText: string;
  xpBonus: number;
  tone: "primary" | "secondary" | "gold" | "purple";
  iconName: AchievementIconName;
}

export interface UnlockedAchievement {
  achievementId: string;
  unlockedAtLabel: string;
}

export interface AchievementProgressItem {
  item: AchievementItem;
  unlocked: boolean;
  unlockedAtLabel?: string;
  currentProgress: number;
  targetProgress: number;
}

export interface ProgressMutationResult {
  alreadyCompleted: boolean;
  xpAwarded: number;
  achievementBonusXp: number;
  totalXpAwarded: number;
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
  newlyUnlockedAchievements: readonly AchievementItem[];
}
