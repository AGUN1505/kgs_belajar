"use client";

import { useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { Badge, Button, ButtonLink, Card } from "@/components/ui";
import type { QuestDefinition } from "@/types/curriculum";
import type { QuestEvaluationReport } from "@/types/evaluator";
import { FeedbackPanel } from "./feedback-panel";

export interface QuestInstructionPanelProps {
  quest: QuestDefinition;
  prevQuest: QuestDefinition | null;
  nextQuest: QuestDefinition | null;
  report: QuestEvaluationReport | null;
  isEvaluating: boolean;
  isStaleAfterEdit: boolean;
  submitError?: string | null;
  onRetrySubmit?: () => void;
  onRetryEvaluate: () => void;
  onOpenResultDialog: () => void;
}

/**
 * Panel instruksi quest, daftar kriteria, petunjuk bertahap, serta panel evaluasi otomatis.
 */
export function QuestInstructionPanel({
  quest,
  prevQuest,
  nextQuest,
  report,
  isEvaluating,
  isStaleAfterEdit,
  submitError,
  onRetrySubmit,
  onRetryEvaluate,
  onOpenResultDialog,
}: QuestInstructionPanelProps) {
  const [revealedHints, setRevealedHints] = useState(0);

  const canRevealMore = revealedHints < quest.hints.length;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Card variant="elevated" padding="md">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{quest.worldName}</Badge>
          <Badge variant="neutral">Chapter {quest.chapterOrder}</Badge>
          <Badge variant="gold" icon={<Sparkles className="h-3.5 w-3.5" />}>
            +{quest.xpReward} XP
          </Badge>
        </div>

        <p className="mt-3 font-mono text-xs font-semibold uppercase tracking-wide text-primary">
          {quest.scenarioTag}
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-text">
          {quest.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{quest.brief}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <ButtonLink
            href={`/lessons/${quest.lessonSlug}`}
            variant="ghost"
            size="sm"
            leftIcon={<BookOpen className="h-4 w-4" />}
          >
            Baca Ulang Materi
          </ButtonLink>
          <ButtonLink
            href={`/worlds/${quest.worldSlug}`}
            variant="ghost"
            size="sm"
            leftIcon={<Compass className="h-4 w-4" />}
          >
            Peta Dunia
          </ButtonLink>
        </div>
      </Card>

      <FeedbackPanel
        report={report}
        isEvaluating={isEvaluating}
        isStaleAfterEdit={isStaleAfterEdit}
        submitError={submitError}
        onRetrySubmit={onRetrySubmit}
        onRetryEvaluate={onRetryEvaluate}
        onOpenResultDialog={onOpenResultDialog}
      />

      <Card variant="default" padding="md">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text">
          Kriteria Keberhasilan Quest
        </h2>
        <ul className="mt-3 space-y-2.5">
          {quest.criteria.map((criterion, index) => (
            <li
              key={criterion.id}
              className="flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-border/80 bg-bg/45 p-2.5"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary/15 font-mono text-[11px] font-bold text-secondary">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text">
                  {criterion.label}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  {criterion.detail}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card variant="default" padding="md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb
              className="h-4 w-4 shrink-0 text-gold"
              aria-hidden="true"
            />
            <h2 className="whitespace-nowrap text-sm font-semibold text-text">
              Petunjuk ({revealedHints}/{quest.hints.length})
            </h2>
          </div>

          {canRevealMore && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="shrink-0 whitespace-nowrap"
              rightIcon={<ChevronDown className="h-4 w-4" />}
              onClick={() =>
                setRevealedHints((prev) =>
                  Math.min(prev + 1, quest.hints.length),
                )
              }
            >
              Buka Petunjuk
            </Button>
          )}
        </div>

        {revealedHints === 0 ? (
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Butuh arahan? Buka petunjuk satu per satu tanpa langsung membocorkan
            seluruh jawaban.
          </p>
        ) : (
          <ol className="mt-3 space-y-2">
            {quest.hints.slice(0, revealedHints).map((hint, idx) => (
              <li
                key={idx}
                className="rounded-[var(--radius-sm)] border border-gold/30 bg-gold/10 px-3 py-2 text-xs leading-relaxed text-text"
              >
                <span className="font-semibold text-gold">
                  Petunjuk {idx + 1}:{" "}
                </span>
                {hint}
              </li>
            ))}
          </ol>
        )}
      </Card>

      <nav
        aria-label="Navigasi antar Coding Quest"
        className="flex flex-wrap items-center justify-between gap-2"
      >
        {prevQuest ? (
          <ButtonLink
            href={`/play/${prevQuest.slug}`}
            variant="ghost"
            size="sm"
            leftIcon={<ChevronLeft className="h-4 w-4" />}
          >
            Quest Sebelumnya
          </ButtonLink>
        ) : (
          <span />
        )}

        {nextQuest && (
          <ButtonLink
            href={`/play/${nextQuest.slug}`}
            variant="secondary"
            size="sm"
            rightIcon={<ChevronRight className="h-4 w-4" />}
          >
            Quest Berikutnya
          </ButtonLink>
        )}
      </nav>
    </div>
  );
}
