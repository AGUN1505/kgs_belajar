import { ArrowRight, Clock, ScrollText, Sparkles } from "lucide-react";
import {
  Badge,
  ButtonLink,
  Card,
  EmptyState,
  StatusBadge,
} from "@/components/ui";
import type { ActiveQuestSummary } from "@/types/player";

export interface ActiveQuestCardProps {
  quests: readonly ActiveQuestSummary[];
}

/**
 * Daftar quest yang sedang dikerjakan atau siap dibuka oleh pemain, beserta empty state pemula baru.
 */
export function ActiveQuestCard({ quests }: ActiveQuestCardProps) {
  return (
    <Card as="section" variant="default" padding="md" aria-labelledby="active-quests-heading">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ScrollText className="h-5 w-5 text-purple" aria-hidden="true" />
          <h2
            id="active-quests-heading"
            className="text-lg font-bold tracking-tight text-text"
          >
            Quest Aktif
          </h2>
        </div>
        <Badge variant="purple" pixel>
          {quests.length} AKTIF
        </Badge>
      </div>

      {quests.length === 0 ? (
        <EmptyState
          className="mt-4"
          title="Belum ada quest yang berjalan"
          description="Mulai pelajaran pertama di HTML Village untuk membuka tantangan coding pertamamu."
          action={
            <ButtonLink
              href="/lessons/html-struktur-dokumen"
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Mulai Lesson Pertama
            </ButtonLink>
          }
        />
      ) : (
        <ul className="mt-4 space-y-3">
          {quests.map((quest) => (
            <li
              key={quest.questSlug}
              className="rounded-xl border border-border bg-bg/75 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" pixel>
                    {quest.worldName.toUpperCase()} • 0{quest.chapterOrder}
                  </Badge>
                  <StatusBadge
                    status={quest.status === "in_progress" ? "in_progress" : "available"}
                    label={
                      quest.status === "in_progress" ? "Berlangsung" : "Siap Dimulai"
                    }
                  />
                </div>
                <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
                  +{quest.xpReward} XP
                </Badge>
              </div>

              <h3 className="mt-2.5 text-sm font-bold text-text sm:text-base">
                {quest.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                {quest.objectiveSummary}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Estimasi {quest.estimatedMinutes} menit
                </span>
                <ButtonLink
                  href={`/lessons/${quest.lessonSlug}`}
                  variant="secondary"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Buka Materi
                </ButtonLink>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
