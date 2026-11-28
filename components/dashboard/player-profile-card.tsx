import { BookCheck, CheckCircle2, Sparkles, Trophy } from "lucide-react";
import { PixelAvatar } from "@/components/pixel";
import { Badge, Card, ProgressBar } from "@/components/ui";
import { getLevelProgress } from "@/lib/gamification";
import type { PlayerMockProfile } from "@/types/player";

export interface PlayerProfileCardProps {
  profile: PlayerMockProfile;
}

/**
 * Ringkasan profil pemain, level, progres XP, dan statistik belajar pada Dashboard.
 */
export function PlayerProfileCard({ profile }: PlayerProfileCardProps) {
  const levelInfo = getLevelProgress(profile.totalXp);

  return (
    <Card
      as="section"
      variant="elevated"
      padding="md"
      aria-labelledby="player-profile-heading"
      className="flex h-full flex-col justify-between gap-5"
    >
      <div className="flex items-start gap-4">
        <PixelAvatar
          avatarId={profile.avatarId}
          alt={`Avatar ${profile.displayName}`}
          size="lg"
        />

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="purple" pixel>
              LVL {levelInfo.level}
            </Badge>
            <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
              {profile.totalXp} XP
            </Badge>
          </div>
          <h2
            id="player-profile-heading"
            className="truncate text-lg font-extrabold text-text sm:text-xl"
          >
            {profile.displayName}
          </h2>
          <p className="text-xs font-medium text-secondary sm:text-sm">
            {levelInfo.levelTitle} • {profile.roleLabel}
          </p>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-border bg-bg/70 p-4">
        <ProgressBar
          variant="xp"
          value={levelInfo.xpIntoLevel}
          max={levelInfo.xpNeededForNextLevel}
          label={
            levelInfo.isMaxLevel
              ? "Level Maksimal Prototype Tercapai"
              : `Progres Menuju Level ${levelInfo.level + 1}`
          }
          valueText={
            levelInfo.isMaxLevel
              ? `${profile.totalXp} XP`
              : `${profile.totalXp} / ${levelInfo.nextLevelMinXp} XP`
          }
          pixelValue
        />
        <p className="text-xs text-muted">
          {levelInfo.isMaxLevel
            ? "Seluruh ambang level awal telah terbuka."
            : `Butuh ${levelInfo.xpRemaining} XP lagi untuk naik ke Level ${levelInfo.level + 1}.`}
        </p>
      </div>

      <dl className="grid grid-cols-3 gap-2.5 text-center">
        <div className="rounded-xl border border-border bg-surface p-3">
          <dt className="flex items-center justify-center gap-1 text-[11px] font-medium text-muted">
            <BookCheck className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            <span>Lesson</span>
          </dt>
          <dd className="mt-1 text-lg font-extrabold text-text">
            {profile.completedLessonSlugs.length}
          </dd>
        </div>

        <div className="rounded-xl border border-border bg-surface p-3">
          <dt className="flex items-center justify-center gap-1 text-[11px] font-medium text-muted">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>Quest</span>
          </dt>
          <dd className="mt-1 text-lg font-extrabold text-text">
            {profile.completedQuestSlugs.length}
          </dd>
        </div>

        <div className="rounded-xl border border-border bg-surface p-3">
          <dt className="flex items-center justify-center gap-1 text-[11px] font-medium text-muted">
            <Trophy className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>Badge</span>
          </dt>
          <dd className="mt-1 text-lg font-extrabold text-text">
            {profile.unlockedAchievementsCount ?? profile.recentAchievements.length}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
