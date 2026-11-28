"use client";

import {
  ArrowUpCircle,
  CheckCircle2,
  ChevronRight,
  Code2,
  Compass,
  Sparkles,
  Trophy,
} from "lucide-react";
import { usePlayerPreview } from "@/components/hud";
import { AchievementIcon } from "@/components/profile/achievement-icon";
import { Badge, Button, ButtonLink, Dialog, StatusBadge } from "@/components/ui";
import type { QuestDefinition } from "@/types/curriculum";
import type { QuestEvaluationReport } from "@/types/evaluator";
import type { ProgressMutationResult } from "@/types/gamification";

export interface QuestResultDialogProps {
  open: boolean;
  onClose: () => void;
  quest: QuestDefinition;
  nextQuest: QuestDefinition | null;
  report: QuestEvaluationReport | null;
  rewardOutcome: ProgressMutationResult | null;
}

/**
 * Dialog Ringkasan Hasil Quest (PRD 8.6) dengan perhitungan reward XP idempotent,
 * notifikasi Level Up, serta achievement baru.
 */
export function QuestResultDialog({
  open,
  onClose,
  quest,
  nextQuest,
  report,
  rewardOutcome,
}: QuestResultDialogProps) {
  const { mode } = usePlayerPreview();

  if (!report || report.status !== "passed") {
    return null;
  }

  const alreadyCompleted = rewardOutcome?.alreadyCompleted ?? false;
  const xpEarned = rewardOutcome ? rewardOutcome.xpAwarded : quest.xpReward;
  const bonusXp = rewardOutcome ? rewardOutcome.achievementBonusXp : 0;
  const totalEarned = rewardOutcome ? rewardOutcome.totalXpAwarded : quest.xpReward;
  const newlyUnlocked = rewardOutcome?.newlyUnlockedAchievements ?? [];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Quest Berhasil Diselesaikan!"
      description={`${quest.worldName} · Chapter ${quest.chapterOrder} — ${quest.title}`}
      size="md"
      footer={
        <>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<Code2 className="h-4 w-4" />}
            onClick={onClose}
          >
            Edit Kode Lagi
          </Button>

          {nextQuest ? (
            <ButtonLink
              href={`/play/${nextQuest.slug}`}
              variant="primary"
              size="sm"
              rightIcon={<ChevronRight className="h-4 w-4" />}
            >
              Lanjut ke Quest Berikutnya
            </ButtonLink>
          ) : (
            <ButtonLink
              href={`/worlds/${quest.worldSlug}`}
              variant="primary"
              size="sm"
              leftIcon={<Compass className="h-4 w-4" />}
            >
              Kembali ke Peta Dunia
            </ButtonLink>
          )}
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-primary/50 bg-primary/10 p-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-ink">
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <StatusBadge status="passed" label="Semua Kriteria Lolos" />
              <p className="mt-1 text-xs text-muted">
                {report.passedCount}/{report.totalCount} pemeriksaan DOM &amp;
                tampilan terpenuhi.
              </p>
            </div>
          </div>

          {alreadyCompleted ? (
            <Badge variant="neutral" data-testid="dialog-xp-badge">
              Sudah Pernah Selesai · +0 XP
            </Badge>
          ) : (
            <Badge
              variant="gold"
              icon={<Sparkles className="h-3.5 w-3.5" />}
              data-testid="dialog-xp-badge"
            >
              +{totalEarned} XP{bonusXp > 0 ? ` (+${xpEarned} Quest +${bonusXp} Bonus)` : ""}
            </Badge>
          )}
        </div>

        {rewardOutcome?.leveledUp && (
          <div
            className="flex items-center gap-3 rounded-[var(--radius-md)] border border-purple/50 bg-purple/15 px-3.5 py-2.5 text-xs"
            data-testid="dialog-level-up-banner"
          >
            <ArrowUpCircle
              className="h-5 w-5 shrink-0 text-purple"
              aria-hidden="true"
            />
            <div>
              <p className="font-bold text-text">
                Naik Level! (LVL {rewardOutcome.previousLevel} → LVL{" "}
                {rewardOutcome.newLevel})
              </p>
              <p className="text-muted">
                Total XP melampaui ambang level baru. Teruskan petualanganmu!
              </p>
            </div>
          </div>
        )}

        {newlyUnlocked.length > 0 && (
          <div
            className="space-y-2 rounded-[var(--radius-md)] border border-gold/45 bg-gold/10 p-3"
            data-testid="dialog-unlocked-achievements"
          >
            <p className="text-xs font-bold text-gold">
              Achievement Baru Terbuka ({newlyUnlocked.length})
            </p>
            <ul className="space-y-1.5">
              {newlyUnlocked.map((ach) => (
                <li
                  key={ach.id}
                  className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-border/70 bg-bg/80 px-2.5 py-1.5 text-xs"
                >
                  <span className="flex items-center gap-2 font-semibold text-text">
                    <AchievementIcon iconName={ach.iconName} className="h-3.5 w-3.5" />
                    {ach.title}
                  </span>
                  <Badge variant="gold" pixel>
                    +{ach.xpBonus} XP
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ul className="space-y-1.5">
          {report.results.map((item) => (
            <li
              key={item.testCaseId}
              className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-border/80 bg-bg/60 px-3 py-2 text-xs"
            >
              <span className="flex items-center gap-2 font-medium text-text">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                {item.title}
              </span>
              <span className="font-mono text-[11px] text-primary">
                {item.actualSummary}
              </span>
            </li>
          ))}
        </ul>

        <p className="rounded-[var(--radius-sm)] border border-border/70 bg-bg/60 px-3 py-2 text-xs leading-relaxed text-muted">
          {mode === "authenticated"
            ? alreadyCompleted
              ? "Penyelesaian ulang quest tidak menggandakan XP (guard anti-duplikasi di server). Snapshot solusi terbaru tetap tercatat pada akunmu."
              : "Reward XP, kenaikan level, lencana achievement, dan snapshot kode lulus langsung tersimpan permanen pada akunmu di server."
            : alreadyCompleted
              ? "Penyelesaian ulang quest tidak menggandakan XP. Progres tamu tersimpan sementara di browser ini."
              : "Mode Tamu: Reward XP, level, dan lencana tersimpan sementara di browser ini. Daftar atau masuk untuk memindahkannya secara permanen ke akunmu."}
        </p>
      </div>
    </Dialog>
  );
}
