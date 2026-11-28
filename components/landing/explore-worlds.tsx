"use client";

import { useState } from "react";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { PixelWorldArtwork } from "@/components/pixel";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Dialog,
  SectionContainer,
  StatusBadge,
} from "@/components/ui";
import { WORLDS } from "@/data/worlds";
import type { WorldOverview } from "@/types/curriculum";

/**
 * Bagian kartu 5 dunia belajar HTML & CSS (#dunia) dengan modal silabus aksesibel per dunia.
 */
export function ExploreWorlds() {
  const [selectedWorld, setSelectedWorld] = useState<WorldOverview | null>(null);

  function jumpToPlayground() {
    setSelectedWorld(null);
    window.requestAnimationFrame(() => {
      const target = document.getElementById("playground");
      if (!target) {
        return;
      }
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  return (
    <section id="dunia" aria-labelledby="worlds-heading" className="scroll-mt-20">
      <SectionContainer spacing="lg" className="space-y-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-3">
            <Badge variant="primary" pixel>
              PETA KURIKULUM
            </Badge>
            <h2
              id="worlds-heading"
              className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl"
            >
              5 Dunia Petualangan HTML &amp; CSS
            </h2>
            <p className="text-base text-muted">
              Setiap dunia membimbingmu dari dasar struktur halaman hingga menyusun mini website yang responsif dan rapi.
            </p>
          </div>
          <p className="text-xs text-muted sm:max-w-xs sm:text-right">
            Seluruh 5 dunia (20 chapter interaktif) tersedia berurutan dari dasar HTML hingga proyek mini website.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {WORLDS.map((world) => (
            <Card
              key={world.slug}
              as="article"
              variant="pixel-framed"
              className="flex flex-col justify-between"
            >
              <div>
                <PixelWorldArtwork src={world.artworkSrc} alt={world.artworkAlt} />

                <CardHeader className="mt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={world.accentTone} pixel>
                      DUNIA 0{world.order}
                    </Badge>
                    <StatusBadge
                      status={world.landingStatus}
                      label={
                        world.landingStatus === "available"
                          ? "Tersedia"
                          : "Segera Hadir"
                      }
                    />
                  </div>
                  <CardTitle className="mt-2">{world.name}</CardTitle>
                  <p className="text-xs font-semibold text-secondary">{world.subtitle}</p>
                  <CardDescription className="mt-1">{world.focusSummary}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-3">
                  <div className="rounded-xl border border-border bg-bg/70 p-3 text-xs">
                    <span className="font-semibold text-text">Hasil belajar: </span>
                    <span className="text-muted">{world.learningOutcome}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {world.topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-muted"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </div>

              <CardFooter>
                <span className="text-xs text-muted">
                  <strong className="text-text">{world.chapterCount}</strong> Chapter •{" "}
                  <span className="font-pixel text-[11px] text-gold">+{world.xpTotal} XP</span>
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedWorld(world)}
                  leftIcon={<BookOpen className="h-4 w-4" aria-hidden="true" />}
                >
                  Lihat Silabus Dunia
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </SectionContainer>

      <Dialog
        open={selectedWorld !== null}
        onClose={() => setSelectedWorld(null)}
        title={selectedWorld ? `${selectedWorld.name} — Silabus Dunia` : "Silabus Dunia"}
        description={selectedWorld?.subtitle}
        size="lg"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setSelectedWorld(null)}>
              Tutup
            </Button>
            {selectedWorld?.landingStatus === "available" && (
              <ButtonLink
                href={`/worlds/${selectedWorld.slug}`}
                variant="secondary"
                size="sm"
                onNavigate={() => setSelectedWorld(null)}
              >
                Buka Daftar Chapter
              </ButtonLink>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={jumpToPlayground}
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Coba Pratinjau Playground
            </Button>
          </>
        }
      >
        {selectedWorld && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  status={selectedWorld.landingStatus}
                  label={
                    selectedWorld.landingStatus === "available"
                      ? "Tersedia"
                      : "Segera Hadir"
                  }
                />
                <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
                  +{selectedWorld.xpTotal} XP TOTAL
                </Badge>
              </div>
              <span className="text-xs text-muted">
                {selectedWorld.chapterCount} Chapter Terstruktur
              </span>
            </div>

            <div className="rounded-xl border border-border bg-bg/75 p-3.5 text-xs sm:text-sm">
              <p className="font-semibold text-text">Syarat pembukaan:</p>
              <p className="mt-0.5 text-muted">{selectedWorld.prerequisiteText}</p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-text">Daftar Chapter &amp; Topik</h3>
              <ol className="mt-2.5 space-y-2">
                {selectedWorld.chapters.map((chapter) => (
                  <li
                    key={chapter.order}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-pixel text-[11px] text-primary">
                        0{chapter.order}
                      </span>
                      <span className="font-semibold text-text">{chapter.title}</span>
                    </div>
                    <code className="rounded bg-bg px-2 py-0.5 font-mono text-xs text-secondary">
                      {chapter.topicTag}
                    </code>
                  </li>
                ))}
              </ol>
            </div>

            <p className="text-xs text-muted">
              Catatan tahap MVP: World Map interaktif (`/worlds`) dan halaman Story Lesson (`/lessons/...`) akan diaktifkan pada Fase 5 dan Fase 6.
            </p>
          </div>
        )}
      </Dialog>
    </section>
  );
}
