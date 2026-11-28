import Link from "next/link";
import { Sparkles, Trophy } from "lucide-react";
import { AchievementIcon } from "@/components/profile/achievement-icon";
import { Badge, Card, EmptyState } from "@/components/ui";
import { resolveUnlockedAchievements } from "@/lib/gamification";
import type { UnlockedAchievement } from "@/types/gamification";

export interface RecentAchievementsCardProps {
  achievements: readonly UnlockedAchievement[];
}

/**
 * Menampilkan hingga 3 achievement terbaru pemain beserta tautan ke halaman penuh `/achievements`.
 */
export function RecentAchievementsCard({
  achievements,
}: RecentAchievementsCardProps) {
  const resolved = resolveUnlockedAchievements(achievements).slice(0, 3);

  return (
    <Card
      as="section"
      variant="default"
      padding="md"
      aria-labelledby="recent-achievements-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-gold" aria-hidden="true" />
          <h2
            id="recent-achievements-heading"
            className="text-lg font-bold tracking-tight text-text"
          >
            Achievement Terbaru
          </h2>
        </div>
        <Link
          href="/achievements"
          className="text-xs font-semibold text-secondary hover:underline"
        >
          Lihat Semua →
        </Link>
      </div>

      {resolved.length === 0 ? (
        <EmptyState
          className="mt-4"
          icon={<Trophy className="h-6 w-6 text-gold" aria-hidden="true" />}
          title="Belum ada achievement diraih"
          description="Selesaikan lesson dan quest pertamamu di HTML Village untuk memperoleh lencana serta bonus XP."
        />
      ) : (
        <ul className="mt-4 space-y-2.5">
          {resolved.map(({ item, unlockedAtLabel }) => (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-xl border border-border bg-bg/75 p-3.5"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-surface-elevated">
                <AchievementIcon iconName={item.iconName} />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-text">{item.title}</p>
                  <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
                    +{item.xpBonus} XP
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted">{item.criteriaText}</p>
                <p className="mt-1 text-[11px] font-medium text-primary">
                  {unlockedAtLabel}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
