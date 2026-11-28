import { ArrowRight, BookOpen, CheckCircle2, Lock, Sparkles } from "lucide-react";
import { PixelWorldArtwork } from "@/components/pixel";
import {
  Badge,
  ButtonLink,
  Card,
  ProgressBar,
  StatusBadge,
} from "@/components/ui";
import type { DashboardWorldCardItem } from "@/lib/curriculum";

export interface WorldDetailPanelProps {
  item: DashboardWorldCardItem;
  completedLessonSlugs: readonly string[];
}

function getPrimaryWorldActionText(
  status: DashboardWorldCardItem["status"],
): string {
  switch (status) {
    case "completed":
      return "Tinjau Ulang Dunia";
    case "in_progress":
      return "Lanjutkan Dunia";
    case "available":
      return "Jelajahi Dunia";
    case "locked":
      return "Dunia Masih Terkunci";
  }
}

/**
 * Panel detail dunia yang menampilkan fokus belajar, daftar chapter, syarat pembukaan, dan aksi navigasi.
 */
export function WorldDetailPanel({
  item,
  completedLessonSlugs,
}: WorldDetailPanelProps) {
  const { world, status, completedChapters, totalChapters } = item;
  const isLocked = status === "locked";
  const completedSet = new Set(completedLessonSlugs);

  const nextTargetChapter =
    world.chapters.find(
      (ch) => ch.lessonSlug && !completedSet.has(ch.lessonSlug),
    ) ?? world.chapters.find((ch) => Boolean(ch.lessonSlug));

  return (
    <Card
      id="world-detail-panel"
      as="section"
      variant="pixel-framed"
      padding="md"
      aria-labelledby="world-detail-heading"
      className="flex h-full flex-col justify-between gap-5"
    >
      <div className="space-y-4">
        <PixelWorldArtwork src={world.artworkSrc} alt={world.artworkAlt} />

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={world.accentTone} pixel>
                DUNIA 0{world.order}
              </Badge>
              <StatusBadge status={status} />
            </div>
            <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
              +{world.xpTotal} XP
            </Badge>
          </div>

          <h2
            id="world-detail-heading"
            className="text-xl font-extrabold tracking-tight text-text"
          >
            {world.name}
          </h2>
          <p className="text-xs font-semibold text-secondary">{world.subtitle}</p>
          <p className="text-sm leading-relaxed text-muted">{world.focusSummary}</p>
        </div>

        <div className="rounded-xl border border-border bg-bg/75 p-3 text-xs">
          <span className="font-semibold text-text">Hasil belajar: </span>
          <span className="text-muted">{world.learningOutcome}</span>
        </div>

        <ProgressBar
          variant={status === "completed" ? "world" : "secondary"}
          size="sm"
          value={completedChapters}
          max={totalChapters}
          label="Progres Chapter"
          valueText={`${completedChapters} / ${totalChapters} Chapter`}
        />

        {isLocked && (
          <div
            role="note"
            className="flex items-start gap-3 rounded-xl border border-border-strong bg-bg/85 p-3.5 text-xs"
          >
            <Lock
              className="mt-0.5 h-4 w-4 shrink-0 text-warning"
              aria-hidden="true"
            />
            <div>
              <p className="font-bold text-text">Syarat Pembukaan Dunia</p>
              <p className="mt-0.5 leading-relaxed text-muted">
                {world.prerequisiteText}
              </p>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-secondary">
            Daftar Chapter ({world.chapters.length})
          </h3>
          <ol className="space-y-1.5">
            {world.chapters.map((chapter) => {
              const isChapterDone =
                chapter.lessonSlug !== undefined &&
                completedSet.has(chapter.lessonSlug);

              return (
                <li
                  key={chapter.order}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-bg/65 px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="font-pixel text-[10px] text-primary">
                      0{chapter.order}
                    </span>
                    <span className="truncate font-medium text-text">
                      {chapter.title}
                    </span>
                  </div>

                  {isLocked ? (
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      Terkunci
                    </span>
                  ) : isChapterDone ? (
                    <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Selesai
                    </span>
                  ) : (
                    <span className="shrink-0 font-semibold text-secondary">
                      Tersedia
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-border pt-4">
        {isLocked ? (
          <ButtonLink
            href={`/worlds/${world.slug}`}
            variant="secondary"
            size="lg"
            fullWidth
            disabled
            leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
          >
            {getPrimaryWorldActionText(status)}
          </ButtonLink>
        ) : (
          <>
            <ButtonLink
              href={`/worlds/${world.slug}`}
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              {getPrimaryWorldActionText(status)}
            </ButtonLink>

            {nextTargetChapter?.lessonSlug && (
              <ButtonLink
                href={`/lessons/${nextTargetChapter.lessonSlug}`}
                variant="secondary"
                size="md"
                fullWidth
                leftIcon={<BookOpen className="h-4 w-4" aria-hidden="true" />}
              >
                Buka Ch 0{nextTargetChapter.order}: {nextTargetChapter.title}
              </ButtonLink>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
