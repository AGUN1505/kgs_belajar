"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Lock, Sparkles } from "lucide-react";
import { usePlayerPreview } from "@/components/hud";
import { PixelWorldArtwork } from "@/components/pixel";
import {
  Badge,
  ButtonLink,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  ProgressBar,
  SectionContainer,
  StatusBadge,
} from "@/components/ui";
import {
  getWorldDetailApi,
  isApiClientError,
  type ApiWorldDetailResponse,
} from "@/lib/api-client";
import { getDashboardWorldCards } from "@/lib/curriculum";
import type { WorldOverview } from "@/types/curriculum";

export interface WorldDetailViewProps {
  worldSlug: string;
  initialWorld?: WorldOverview | null;
}

/**
 * Tampilan detail satu dunia pada `/worlds/[worldSlug]` yang selalu membaca silabus & status terbaru dari `/api/v1/worlds/[worldSlug]`.
 */
export function WorldDetailView({
  worldSlug,
  initialWorld = null,
}: WorldDetailViewProps) {
  const { authStatus, mode, user, progressRevision, profile } =
    usePlayerPreview();

  const [detail, setDetail] = useState<ApiWorldDetailResponse | null>(null);
  const [fetchState, setFetchState] = useState<
    "loading" | "ready" | "not_found" | "error"
  >("loading");
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (authStatus === "loading") {
      return;
    }

    let cancelled = false;

    async function fetchWorldDetail() {
      setFetchState("loading");
      setFetchError(null);
      try {
        const res = await getWorldDetailApi(worldSlug);
        if (cancelled) return;
        setDetail(res);
        setFetchState("ready");
      } catch (err) {
        if (cancelled) return;
        setDetail(null);
        if (isApiClientError(err) && err.status === 404) {
          setFetchState("not_found");
          setFetchError(err.message);
          return;
        }
        setFetchState("error");
        setFetchError(
          err instanceof Error
            ? err.message
            : "Gagal memuat detail dunia dari server.",
        );
      }
    }

    void fetchWorldDetail();
    return () => {
      cancelled = true;
    };
  }, [authStatus, progressRevision, reloadTick, user?.id, worldSlug]);

  const localCard = getDashboardWorldCards(profile).find(
    (entry) => entry.world.slug === worldSlug,
  );
  const completedLessons = new Set(profile.completedLessonSlugs);
  const completedQuests = new Set(profile.completedQuestSlugs);

  const serverWorld = detail?.world ?? null;
  const displayTitle = serverWorld?.name ?? initialWorld?.name ?? worldSlug;
  const displayOrder = serverWorld?.order ?? initialWorld?.order ?? 1;
  const displayTone = serverWorld?.accentTone ?? initialWorld?.accentTone ?? "primary";
  const displayArtworkSrc =
    serverWorld?.artworkSrc ??
    initialWorld?.artworkSrc ??
    "/assets/pixel/worlds/html-village.svg";
  const displayArtworkAlt =
    serverWorld?.artworkAlt ?? initialWorld?.artworkAlt ?? displayTitle;

  const status =
    mode === "authenticated" && serverWorld
      ? serverWorld.status
      : (localCard?.status ?? serverWorld?.status ?? "locked");
  const completedChapters =
    mode === "authenticated" && serverWorld
      ? serverWorld.completedChapters
      : (localCard?.completedChapters ?? 0);
  const totalChapters =
    serverWorld?.chapterCount ??
    localCard?.totalChapters ??
    initialWorld?.chapterCount ??
    0;
  const isLocked = status === "locked";

  const chapterItems = detail?.chapters
    ? detail.chapters.map((ch) => ({
        order: ch.order,
        title: ch.title,
        topicTag: ch.topicTag,
        lessonSlug: ch.lessonSlug ?? undefined,
        questSlug: ch.questSlug ?? undefined,
        lessonDone:
          mode === "authenticated"
            ? ch.lessonCompleted
            : Boolean(ch.lessonSlug && completedLessons.has(ch.lessonSlug)),
        questDone:
          mode === "authenticated"
            ? ch.questCompleted
            : Boolean(ch.questSlug && completedQuests.has(ch.questSlug)),
      }))
    : (initialWorld?.chapters ?? []).map((ch) => ({
        order: ch.order,
        title: ch.title,
        topicTag: ch.topicTag,
        lessonSlug: ch.lessonSlug,
        questSlug: ch.questSlug,
        lessonDone: Boolean(ch.lessonSlug && completedLessons.has(ch.lessonSlug)),
        questDone: Boolean(ch.questSlug && completedQuests.has(ch.questSlug)),
      }));

  const isLoading = authStatus === "loading" || fetchState === "loading";

  return (
    <SectionContainer spacing="md" className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <ButtonLink
          href="/worlds"
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
        >
          Kembali ke World Map
        </ButtonLink>
        <ButtonLink href="/dashboard" variant="ghost" size="sm">
          Dashboard
        </ButtonLink>
      </div>

      {isLoading ? (
        <LoadingState variant="panel" label={`Memuat detail ${displayTitle}...`} />
      ) : fetchState === "not_found" ? (
        <EmptyState
          title="Dunia belajar tidak ditemukan"
          description={
            fetchError ||
            "Dunia ini belum dipublikasikan atau URL yang Anda buka tidak tersedia."
          }
          action={
            <ButtonLink href="/worlds" variant="primary" size="sm">
              Kembali ke World Map
            </ButtonLink>
          }
        />
      ) : fetchState === "error" ? (
        <ErrorState
          title={`Gagal memuat ${displayTitle}`}
          message={
            fetchError ||
            "Tidak dapat memuat silabus dan progres dunia dari server."
          }
          onRetry={() => setReloadTick((prev) => prev + 1)}
        />
      ) : (
        <>
          <Card variant="pixel-framed" padding="lg">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-4">
                <PixelWorldArtwork src={displayArtworkSrc} alt={displayArtworkAlt} />
              </div>

              <div className="space-y-3 lg:col-span-8">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={displayTone} pixel>
                    DUNIA 0{displayOrder}
                  </Badge>
                  <StatusBadge status={status} />
                  <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
                    +{serverWorld?.xpTotal ?? initialWorld?.xpTotal ?? 0} XP
                  </Badge>
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
                  {displayTitle}
                </h1>
                <p className="text-sm font-semibold text-secondary">
                  {serverWorld?.subtitle ?? initialWorld?.subtitle}
                </p>
                <p className="text-sm leading-relaxed text-muted sm:text-base">
                  {serverWorld?.focusSummary ?? initialWorld?.focusSummary}
                </p>

                <ProgressBar
                  variant={status === "completed" ? "world" : "secondary"}
                  size="md"
                  value={completedChapters}
                  max={Math.max(totalChapters, 1)}
                  label="Progres Penyelesaian Dunia"
                  valueText={`${completedChapters} / ${totalChapters} Chapter`}
                />

                {isLocked && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-warning/45 bg-warning-surface/50 p-3.5 text-xs sm:text-sm"
                  >
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                    <div>
                      <p className="font-bold text-text">Dunia Ini Belum Terbuka</p>
                      <p className="mt-0.5 text-muted">
                        {serverWorld?.prerequisiteText ?? initialWorld?.prerequisiteText}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          <section aria-labelledby="chapters-heading" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="chapters-heading" className="text-xl font-bold text-text">
                Daftar Chapter ({chapterItems.length})
              </h2>
              <Badge variant={isLocked ? "warning" : "primary"}>
                {isLocked ? "Kurikulum Lanjutan" : "Story Lesson Aktif"}
              </Badge>
            </div>

            <ol className="space-y-3">
              {chapterItems.map((chapter) => {
                const isChapterFullyDone =
                  chapter.questDone || (!chapter.questSlug && chapter.lessonDone);

                return (
                  <li key={chapter.order}>
                    <Card
                      variant="default"
                      padding="sm"
                      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-pixel text-xs text-primary">
                            CH 0{chapter.order}
                          </span>
                          <h3 className="text-base font-bold text-text">
                            {chapter.title}
                          </h3>
                          {isLocked ? (
                            <StatusBadge status="locked" />
                          ) : isChapterFullyDone ? (
                            <StatusBadge status="completed" label="Quest Selesai" />
                          ) : chapter.lessonDone ? (
                            <StatusBadge
                              status="in_progress"
                              label="Lesson Selesai · Siap Quest"
                            />
                          ) : (
                            <StatusBadge status="available" label="Siap Dimulai" />
                          )}
                        </div>
                        <p className="font-mono text-xs text-secondary">
                          {chapter.topicTag}
                        </p>
                      </div>

                      {isLocked ? (
                        <ButtonLink
                          href="/worlds"
                          variant="secondary"
                          size="sm"
                          disabled
                          leftIcon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                        >
                          Terkunci
                        </ButtonLink>
                      ) : chapter.lessonSlug ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <ButtonLink
                            href={`/lessons/${chapter.lessonSlug}`}
                            variant={chapter.lessonDone ? "secondary" : "primary"}
                            size="sm"
                            leftIcon={
                              chapter.lessonDone ? (
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                              )
                            }
                            rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                          >
                            {chapter.lessonDone ? "Tinjau Materi" : "Mulai Materi"}
                          </ButtonLink>
                          {chapter.questSlug && (
                            <ButtonLink
                              href={`/play/${chapter.questSlug}`}
                              variant={chapter.questDone ? "ghost" : "secondary"}
                              size="sm"
                            >
                              {chapter.questDone ? "Ulangi Quest" : "Buka Quest"}
                            </ButtonLink>
                          )}
                        </div>
                      ) : (
                        <StatusBadge status="coming_soon" />
                      )}
                    </Card>
                  </li>
                );
              })}
            </ol>
          </section>
        </>
      )}
    </SectionContainer>
  );
}
