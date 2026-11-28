"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { usePlayerPreview } from "@/components/hud";
import { Badge, Button, Card, StatusBadge } from "@/components/ui";
import { XP_REWARDS } from "@/data/gamification-config";
import { cn } from "@/lib/cn";
import type { LessonQuickPractice } from "@/types/curriculum";
import type { ProgressMutationResult } from "@/types/gamification";

export interface QuickPracticeProps {
  lessonSlug?: string;
  practice: LessonQuickPractice;
}

/**
 * Latihan singkat interaktif yang mencatat penyelesaian lesson + XP otoritatif ke server (atau browser untuk Mode Tamu).
 */
export function QuickPractice({ lessonSlug, practice }: QuickPracticeProps) {
  const { mode, progressState, completeLessonProgress } = usePlayerPreview();

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [hasChecked, setHasChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [lastOutcome, setLastOutcome] = useState<ProgressMutationResult | null>(
    null,
  );

  const isLessonCompleted = lessonSlug
    ? progressState.completedLessonSlugs.includes(lessonSlug)
    : false;

  const selectedOption =
    practice.options.find((opt) => opt.id === selectedOptionId) ?? null;

  function handleSelect(optionId: string) {
    setSelectedOptionId(optionId);
    setHasChecked(false);
    setSaveError(null);
  }

  async function saveLessonCompletion() {
    if (!lessonSlug) {
      return;
    }
    setIsSaving(true);
    setSaveError(null);
    try {
      const outcome = await completeLessonProgress(lessonSlug);
      setLastOutcome(outcome);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan penyelesaian materi ke server.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCheck() {
    if (!selectedOption) {
      return;
    }
    setHasChecked(true);
    if (selectedOption.isCorrect && lessonSlug) {
      await saveLessonCompletion();
    }
  }

  async function handleMarkReadComplete() {
    await saveLessonCompletion();
  }

  function handleReset() {
    setSelectedOptionId(null);
    setHasChecked(false);
    setShowHint(false);
    setSaveError(null);
  }

  return (
    <Card
      as="section"
      variant="pixel-framed"
      padding="md"
      aria-labelledby="quick-practice-heading"
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-gold" aria-hidden="true" />
          <h2
            id="quick-practice-heading"
            className="text-lg font-bold tracking-tight text-text"
          >
            Latihan Singkat
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isLessonCompleted ? (
            <StatusBadge status="completed" label="Materi Selesai" />
          ) : (
            <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
              +{XP_REWARDS.lessonComplete} XP
            </Badge>
          )}
          <Badge variant="purple" pixel>
            CEK PEMAHAMAN
          </Badge>
        </div>
      </div>

      <p className="text-base leading-relaxed text-text">{practice.prompt}</p>

      {practice.codeSnippet && (
        <pre className="max-w-full overflow-x-auto rounded-xl border border-border bg-bg p-3.5 font-mono text-xs leading-relaxed text-secondary sm:text-sm">
          <code>{practice.codeSnippet}</code>
        </pre>
      )}

      <div
        role="radiogroup"
        aria-label="Pilihan jawaban latihan singkat"
        className="space-y-2.5"
      >
        {practice.options.map((option) => {
          const isSelected = option.id === selectedOptionId;

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelect(option.id)}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                isSelected
                  ? "border-secondary bg-info-surface/65 text-text"
                  : "border-border bg-bg/75 text-text/90 hover:border-border-strong hover:bg-surface-elevated",
              )}
            >
              <span
                className={cn(
                  "min-w-0 flex-1 break-words text-sm sm:text-base",
                  option.isCode && "font-mono text-xs text-secondary sm:text-sm",
                )}
              >
                {option.label}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                  isSelected
                    ? "border-secondary bg-secondary text-secondary-ink"
                    : "border-border-strong bg-bg",
                )}
              >
                {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <Button
          variant="primary"
          size="sm"
          disabled={!selectedOption || isSaving}
          isLoading={isSaving && hasChecked}
          loadingText="Menyimpan..."
          onClick={() => void handleCheck()}
        >
          Periksa Jawaban
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowHint((prev) => !prev)}
          leftIcon={<Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          {showHint ? "Sembunyikan Petunjuk" : "Lihat Petunjuk"}
        </Button>

        {lessonSlug && !isLessonCompleted && (
          <Button
            variant="ghost"
            size="sm"
            disabled={isSaving}
            isLoading={isSaving && !hasChecked}
            loadingText="Menyimpan..."
            onClick={() => void handleMarkReadComplete()}
            leftIcon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Tandai Materi Selesai (+{XP_REWARDS.lessonComplete} XP)
          </Button>
        )}

        {(selectedOptionId !== null || hasChecked) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Coba Lagi
          </Button>
        )}
      </div>

      {showHint && (
        <div className="rounded-xl border border-gold/40 bg-warning-surface/45 p-3.5 text-sm text-text/95">
          <strong className="text-gold">Petunjuk:</strong> {practice.hint}
        </div>
      )}

      <div aria-live="polite" className="space-y-2.5">
        {hasChecked && selectedOption && (
          <div
            className={cn(
              "space-y-2 rounded-xl border p-4",
              selectedOption.isCorrect
                ? "border-primary/45 bg-success-surface/55"
                : "border-danger/45 bg-danger-surface/55",
            )}
          >
            <StatusBadge
              status={selectedOption.isCorrect ? "passed" : "failed"}
              label={selectedOption.isCorrect ? "Tepat!" : "Belum Tepat"}
            />
            <p className="text-sm leading-relaxed text-text sm:text-base">
              {selectedOption.feedback}
            </p>
          </div>
        )}

        {saveError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-danger/55 bg-danger-surface/75 px-4 py-3 text-xs text-text"
          >
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
              <span>{saveError}</span>
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void saveLessonCompletion()}
            >
              Coba Simpan Lagi
            </Button>
          </div>
        )}

        {lastOutcome && !saveError && (
          <div
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/45 bg-gold/10 px-4 py-2.5 text-xs text-text"
            data-testid="lesson-reward-banner"
          >
            {lastOutcome.alreadyCompleted ? (
              <span>
                Materi sudah selesai sebelumnya ·{" "}
                <strong className="text-gold">+0 XP (Anti-Duplikasi)</strong>
              </span>
            ) : (
              <span>
                Materi selesai! Kamu memperoleh{" "}
                <strong className="text-gold">
                  +{lastOutcome.totalXpAwarded} XP
                </strong>
                {lastOutcome.leveledUp
                  ? ` · Naik ke Level ${lastOutcome.newLevel}!`
                  : "."}
              </span>
            )}
            {mode === "authenticated" ? (
              <Badge variant="primary">Tersimpan di akunmu</Badge>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="neutral">Tersimpan sementara (Mode Tamu)</Badge>
                <Link
                  href={`/register?next=${encodeURIComponent(
                    lessonSlug ? `/lessons/${lessonSlug}` : "/dashboard",
                  )}`}
                  className="font-semibold text-secondary hover:underline"
                >
                  Daftar untuk simpan permanen →
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
