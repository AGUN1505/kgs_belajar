"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Info, Map as MapIcon } from "lucide-react";
import { usePlayerPreview } from "@/components/hud";
import {
  Badge,
  ButtonLink,
  ErrorState,
  LoadingState,
  SectionContainer,
} from "@/components/ui";
import { getWorldsApi, type ApiWorldSummary } from "@/lib/api-client";
import { getDashboardWorldCards } from "@/lib/curriculum";
import type { WorldSlug } from "@/types/curriculum";
import { InteractiveWorldMap } from "./interactive-world-map";
import { WorldAccessibleList } from "./world-accessible-list";
import { WorldDetailPanel } from "./world-detail-panel";

/**
 * Halaman kerja World Map Interaktif yang sinkron dengan `/api/v1/worlds` (server + overlay tamu).
 */
export function WorldMapWorkspace() {
  const { authStatus, mode, user, progressRevision, profile } =
    usePlayerPreview();

  const [serverWorlds, setServerWorlds] = useState<ApiWorldSummary[] | null>(
    null,
  );
  const [fetchState, setFetchState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [selectedWorldSlug, setSelectedWorldSlug] = useState<WorldSlug>(
    profile.continueTarget.worldSlug,
  );

  useEffect(() => {
    if (authStatus === "loading") {
      return;
    }

    let cancelled = false;

    async function fetchWorlds() {
      setFetchState("loading");
      setFetchError(null);
      try {
        const res = await getWorldsApi();
        if (cancelled) return;
        setServerWorlds(res.worlds);
        setFetchState("ready");
      } catch (err) {
        if (cancelled) return;
        setServerWorlds(null);
        setFetchState("error");
        setFetchError(
          err instanceof Error
            ? err.message
            : "Gagal memuat daftar dunia dari server.",
        );
      }
    }

    void fetchWorlds();
    return () => {
      cancelled = true;
    };
  }, [authStatus, progressRevision, reloadTick, user?.id]);

  const baseWorldCards = getDashboardWorldCards(profile);
  const worldCards =
    serverWorlds && serverWorlds.length > 0
      ? serverWorlds.map((sw) => {
          const existing = baseWorldCards.find((item) => item.world.slug === sw.slug);
          const mergedWorld = existing
            ? {
                ...existing.world,
                order: sw.order,
                name: sw.name,
                subtitle: sw.subtitle,
                focusSummary: sw.focusSummary,
                learningOutcome: sw.learningOutcome,
                topics: sw.topics,
                chapterCount: sw.chapterCount,
                xpTotal: sw.xpTotal,
                landingStatus:
                  sw.landingStatus === "coming_soon"
                    ? ("coming_soon" as const)
                    : ("available" as const),
                prerequisiteText: sw.prerequisiteText,
                accentTone: sw.accentTone,
                artworkSrc: sw.artworkSrc,
                artworkAlt: sw.artworkAlt,
                mapCoordinate: sw.mapCoordinate,
              }
            : {
                slug: sw.slug,
                order: sw.order,
                name: sw.name,
                subtitle: sw.subtitle,
                focusSummary: sw.focusSummary,
                learningOutcome: sw.learningOutcome,
                topics: sw.topics,
                chapters: [],
                chapterCount: sw.chapterCount,
                xpTotal: sw.xpTotal,
                landingStatus:
                  sw.landingStatus === "coming_soon"
                    ? ("coming_soon" as const)
                    : ("available" as const),
                prerequisiteText: sw.prerequisiteText,
                accentTone: sw.accentTone,
                artworkSrc: sw.artworkSrc,
                artworkAlt: sw.artworkAlt,
                mapCoordinate: sw.mapCoordinate,
              };

          if (mode === "authenticated" || !existing) {
            return {
              world: mergedWorld,
              status: sw.status,
              completedChapters: sw.completedChapters,
              totalChapters: sw.chapterCount,
            };
          }

          return {
            world: mergedWorld,
            status: existing.status,
            completedChapters: existing.completedChapters,
            totalChapters: sw.chapterCount,
          };
        })
      : baseWorldCards;

  const selectedWorldItem =
    worldCards.find((item) => item.world.slug === selectedWorldSlug) ??
    worldCards[0];

  const isLoading = authStatus === "loading" || fetchState === "loading";

  return (
    <SectionContainer spacing="md" className="space-y-6 sm:space-y-8">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" pixel icon={<MapIcon className="h-3 w-3" />}>
              WORLD MAP
            </Badge>
            <Badge variant="purple">5 Dunia Terstruktur</Badge>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
            Peta Dunia Petualangan HTML &amp; CSS
          </h1>
          <p className="max-w-2xl text-sm text-muted sm:text-base">
            Pilih titik dunia pada peta atau daftar kartu untuk melihat silabus chapter, progres belajar, serta syarat pembukaan dunia lanjutan.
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

      {mode === "guest" && fetchState === "ready" && (
        <div
          role="note"
          className="flex flex-col gap-2 rounded-xl border border-border bg-surface/85 px-4 py-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-2">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
              aria-hidden="true"
            />
            <span>
              Kamu sedang melihat peta dunia dalam <strong className="text-text">Mode Tamu</strong>. Masuk atau daftar untuk menyimpan progres pembukaan dunia ke akun.
            </span>
          </span>
          <ButtonLink
            href="/login?next=%2Fworlds"
            variant="secondary"
            size="sm"
            className="shrink-0"
          >
            Masuk Akun
          </ButtonLink>
        </div>
      )}

      {isLoading ? (
        <LoadingState variant="panel" label="Memuat peta dunia belajar..." />
      ) : fetchState === "error" ? (
        <ErrorState
          title="Gagal memuat Peta Dunia"
          message={
            fetchError ||
            "Tidak dapat memuat status dunia belajar dari server."
          }
          onRetry={() => setReloadTick((prev) => prev + 1)}
        />
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <InteractiveWorldMap
                worlds={worldCards}
                selectedWorldSlug={selectedWorldItem.world.slug}
                onSelectWorld={setSelectedWorldSlug}
              />
              <div className="md:hidden">
                <WorldAccessibleList
                  worlds={worldCards}
                  selectedWorldSlug={selectedWorldItem.world.slug}
                  onSelectWorld={setSelectedWorldSlug}
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <WorldDetailPanel
                item={selectedWorldItem}
                completedLessonSlugs={profile.completedLessonSlugs}
              />
            </div>
          </div>

          <div className="hidden md:block">
            <WorldAccessibleList
              worlds={worldCards}
              selectedWorldSlug={selectedWorldItem.world.slug}
              onSelectWorld={setSelectedWorldSlug}
            />
          </div>
        </>
      )}
    </SectionContainer>
  );
}
