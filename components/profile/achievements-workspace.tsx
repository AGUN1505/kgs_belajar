"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Info, Lock, Sparkles, Trophy } from "lucide-react";
import { usePlayerPreview } from "@/components/hud";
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
  Tabs,
  type TabItem,
} from "@/components/ui";
import { getAchievementsApi, type ApiAchievementEntry } from "@/lib/api-client";
import { evaluateAchievementStatuses } from "@/lib/gamification";
import type { AchievementProgressItem } from "@/types/gamification";
import { AchievementIcon } from "./achievement-icon";

type AchievementFilter = "all" | "unlocked" | "locked";

function formatServerUnlockedAt(iso: string | null): string {
  if (!iso) return "Sudah diraih";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "Sudah diraih";
  }
  return `Diraih ${date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

function AchievementCardList({ items }: { items: AchievementProgressItem[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Trophy className="h-6 w-6 text-gold" aria-hidden="true" />}
        title="Belum ada achievement pada kategori ini"
        description="Selesaikan lesson dan quest di HTML Village atau CSS Workshop untuk membuka lebih banyak lencana."
        action={
          <ButtonLink href="/worlds" variant="primary" size="sm">
            Jelajahi Peta Dunia
          </ButtonLink>
        }
      />
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {items.map((entry) => {
        const { item, unlocked, unlockedAtLabel, currentProgress, targetProgress } =
          entry;
        return (
          <li key={item.id}>
            <Card
              variant={unlocked ? "elevated" : "default"}
              padding="md"
              className={
                unlocked
                  ? "flex h-full flex-col justify-between gap-4 border-primary/45"
                  : "flex h-full flex-col justify-between gap-4 opacity-90"
              }
              data-testid={`achievement-card-${item.id}`}
              data-unlocked={unlocked ? "true" : "false"}
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3.5">
                  <span
                    className={
                      unlocked
                        ? "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/50 bg-primary/15"
                        : "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-bg/70 grayscale"
                    }
                  >
                    <AchievementIcon iconName={item.iconName} className="h-5 w-5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusBadge
                        status={unlocked ? "completed" : "locked"}
                        label={unlocked ? "Diraih" : "Terkunci"}
                      />
                      <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
                        +{item.xpBonus} XP
                      </Badge>
                    </div>

                    <h2 className="mt-2 text-base font-bold text-text">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border/80 bg-bg/60 p-3 text-xs">
                  <p className="font-semibold text-text">Syarat:</p>
                  <p className="mt-0.5 text-muted">{item.criteriaText}</p>
                </div>
              </div>

              <div className="space-y-2">
                <ProgressBar
                  variant={unlocked ? "world" : "secondary"}
                  size="sm"
                  value={currentProgress}
                  max={targetProgress}
                  label="Progres Kriteria"
                  valueText={`${currentProgress} / ${targetProgress}`}
                />
                <div className="flex items-center gap-1.5 text-xs">
                  {unlocked ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                      <span className="font-medium text-primary">
                        {unlockedAtLabel || "Sudah diraih"}
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                      <span className="text-muted">Belum terbuka</span>
                    </>
                  )}
                </div>
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Halaman katalog Achievement lengkap (terbuka & terkunci) yang sinkron dengan `/api/v1/achievements`.
 */
export function AchievementsWorkspace() {
  const { authStatus, mode, user, progressRevision, progressState } =
    usePlayerPreview();
  const [filter, setFilter] = useState<AchievementFilter>("all");
  const [serverList, setServerList] = useState<ApiAchievementEntry[] | null>(
    null,
  );
  const [fetchState, setFetchState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (authStatus === "loading") {
      return;
    }

    let cancelled = false;

    async function fetchAchievements() {
      setFetchState("loading");
      setFetchError(null);
      try {
        const res = await getAchievementsApi();
        if (cancelled) return;
        setServerList(res.achievements);
        setFetchState("ready");
      } catch (err) {
        if (cancelled) return;
        setServerList(null);
        setFetchState("error");
        setFetchError(
          err instanceof Error
            ? err.message
            : "Gagal memuat daftar achievement dari server.",
        );
      }
    }

    void fetchAchievements();
    return () => {
      cancelled = true;
    };
  }, [authStatus, progressRevision, reloadTick, user?.id]);

  const allEvaluated: AchievementProgressItem[] =
    mode === "authenticated" && serverList
      ? serverList.map((entry) => ({
          item: {
            id: entry.id,
            slug: entry.slug,
            title: entry.title,
            description: entry.description,
            criteriaText: entry.criteriaText,
            xpBonus: entry.xpBonus,
            tone: entry.tone,
            iconName: entry.iconName,
          },
          unlocked: entry.unlocked,
          unlockedAtLabel: entry.unlocked
            ? formatServerUnlockedAt(entry.unlockedAt)
            : undefined,
          currentProgress: entry.currentProgress,
          targetProgress: entry.targetProgress,
        }))
      : evaluateAchievementStatuses(
          progressState.completedLessonSlugs,
          progressState.completedQuestSlugs,
          progressState.unlockedAchievements,
        );

  const unlockedList = allEvaluated.filter((entry) => entry.unlocked);
  const lockedList = allEvaluated.filter((entry) => !entry.unlocked);
  const totalBonusEarned = unlockedList.reduce(
    (sum, entry) => sum + entry.item.xpBonus,
    0,
  );

  const tabItems: TabItem[] = [
    {
      id: "all",
      label: "Semua",
      badge: `${allEvaluated.length}`,
      content: <AchievementCardList items={allEvaluated} />,
    },
    {
      id: "unlocked",
      label: "Sudah Diraih",
      badge: `${unlockedList.length}`,
      content: <AchievementCardList items={unlockedList} />,
    },
    {
      id: "locked",
      label: "Belum Diraih",
      badge: `${lockedList.length}`,
      content: <AchievementCardList items={lockedList} />,
    },
  ];

  const isLoading = authStatus === "loading" || fetchState === "loading";

  return (
    <SectionContainer spacing="md" className="space-y-6 sm:space-y-8">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold" pixel icon={<Trophy className="h-3 w-3" />}>
              ACHIEVEMENTS
            </Badge>
            {fetchState === "ready" && (
              <Badge variant="purple">
                {unlockedList.length} / {allEvaluated.length} Terbuka
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
            Lencana &amp; Pencapaian Pemain
          </h1>
          <p className="max-w-2xl text-sm text-muted sm:text-base">
            Setiap lencana terbuka secara otomatis satu kali saat syarat quest atau dunia terpenuhi, lengkap dengan bonus XP.
          </p>
        </div>

        <ButtonLink
          href="/dashboard"
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
        >
          Kembali ke Dashboard
        </ButtonLink>
      </div>

      {isLoading ? (
        <LoadingState variant="card" count={4} label="Memuat daftar achievement..." />
      ) : fetchState === "error" ? (
        <ErrorState
          title="Gagal memuat Achievements"
          message={
            fetchError ||
            "Tidak dapat memuat katalog dan status lencana dari server."
          }
          onRetry={() => setReloadTick((prev) => prev + 1)}
        />
      ) : (
        <>
          <Card variant="pixel-framed" padding="md">
            <div className="grid gap-4 md:grid-cols-12 md:items-center">
              <div className="space-y-2 md:col-span-8">
                <p className="text-sm font-bold text-text">
                  Progres Koleksi Lencana ({progressState.displayName})
                </p>
                <ProgressBar
                  variant="xp"
                  size="md"
                  value={unlockedList.length}
                  max={allEvaluated.length}
                  label="Total Lencana Terbuka"
                  valueText={`${unlockedList.length} / ${allEvaluated.length}`}
                  pixelValue
                />
              </div>

              <div className="rounded-xl border border-gold/40 bg-gold/10 p-3.5 text-center md:col-span-4">
                <p className="text-xs font-medium text-muted">
                  Bonus XP dari Achievement
                </p>
                <p className="mt-1 font-pixel text-lg text-gold">
                  +{totalBonusEarned} XP
                </p>
              </div>
            </div>
          </Card>

          {mode === "guest" && (
            <div
              role="note"
              className="flex flex-col gap-2 rounded-xl border border-border bg-surface/80 px-4 py-3 text-xs leading-relaxed text-muted sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                <span>
                  <strong className="text-text">Mode Tamu:</strong> Lencana &amp; XP saat ini tersimpan sementara di browser lokal. Daftar atau masuk akun agar lencana permanen lintas perangkat.
                </span>
              </span>
              <ButtonLink
                href="/register?next=%2Fachievements"
                variant="primary"
                size="sm"
                className="shrink-0"
              >
                Daftar Akun Gratis
              </ButtonLink>
            </div>
          )}

          <Tabs
            ariaLabel="Filter status achievement"
            items={tabItems}
            value={filter}
            onValueChange={(nextId) => setFilter(nextId as AchievementFilter)}
          />
        </>
      )}
    </SectionContainer>
  );
}
