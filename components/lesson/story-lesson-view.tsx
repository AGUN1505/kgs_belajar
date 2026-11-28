"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, LayoutDashboard, Lock } from "lucide-react";
import { usePlayerPreview } from "@/components/hud";
import {
  ButtonLink,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  SectionContainer,
} from "@/components/ui";
import { getLessonDetailApi, isApiClientError } from "@/lib/api-client";
import type { StoryLesson, WorldSlug } from "@/types/curriculum";
import { CharacterDialogue } from "./character-dialogue";
import { CodeVisualExample } from "./code-visual-example";
import { ConceptExplanation } from "./concept-explanation";
import { LearningObjectives } from "./learning-objectives";
import { LessonNavigation } from "./lesson-navigation";
import { QuickPractice } from "./quick-practice";
import { StoryIntro } from "./story-intro";

export interface StoryLessonViewProps {
  lessonSlug: string;
  initialLesson?: StoryLesson | null;
  prevLesson: StoryLesson | null;
  nextLesson: StoryLesson | null;
}

function hydrateLessonFromServer(
  raw: Record<string, unknown>,
  fallback: StoryLesson | null,
): StoryLesson {
  return {
    slug: typeof raw.slug === "string" ? raw.slug : (fallback?.slug ?? ""),
    questSlug:
      typeof raw.questSlug === "string"
        ? raw.questSlug
        : (fallback?.questSlug ?? ""),
    questTitle:
      typeof raw.questTitle === "string"
        ? raw.questTitle
        : (fallback?.questTitle ?? "Coding Quest"),
    worldSlug:
      (typeof raw.worldSlug === "string"
        ? raw.worldSlug
        : fallback?.worldSlug ?? "html-village") as WorldSlug,
    worldName:
      typeof raw.worldName === "string"
        ? raw.worldName
        : (fallback?.worldName ?? "HTML Village"),
    chapterOrder:
      typeof raw.chapterOrder === "number"
        ? raw.chapterOrder
        : (fallback?.chapterOrder ?? 1),
    title: typeof raw.title === "string" ? raw.title : (fallback?.title ?? ""),
    estimatedMinutes:
      typeof raw.estimatedMinutes === "number"
        ? raw.estimatedMinutes
        : (fallback?.estimatedMinutes ?? 5),
    xpReward:
      typeof raw.xpReward === "number"
        ? raw.xpReward
        : (fallback?.xpReward ?? 50),
    storyIntro:
      (raw.storyIntro as StoryLesson["storyIntro"] | undefined) ??
      fallback?.storyIntro ?? {
        settingTag: "STORY LESSON",
        title: "",
        narrative: "",
      },
    dialogue:
      (raw.dialogue as StoryLesson["dialogue"] | undefined) ??
      fallback?.dialogue ??
      [],
    objectives:
      (raw.objectives as StoryLesson["objectives"] | undefined) ??
      fallback?.objectives ??
      [],
    explanations:
      (raw.explanations as StoryLesson["explanations"] | undefined) ??
      fallback?.explanations ??
      [],
    codeExample:
      (raw.codeExample as StoryLesson["codeExample"] | undefined) ??
      fallback?.codeExample ?? {
        title: "",
        caption: "",
        htmlCode: "",
      },
    quickPractice:
      (raw.quickPractice as StoryLesson["quickPractice"] | undefined) ??
      fallback?.quickPractice ?? {
        prompt: "",
        options: [],
        hint: "",
      },
  };
}

/**
 * Menyusun template lengkap Story Lesson dengan verifikasi akses & sinkronisasi konten terbaru dari server API.
 */
export function StoryLessonView({
  lessonSlug,
  initialLesson = null,
  prevLesson,
  nextLesson,
}: StoryLessonViewProps) {
  const { authStatus, user } = usePlayerPreview();
  const [serverLesson, setServerLesson] = useState<StoryLesson | null>(null);
  const [accessState, setAccessState] = useState<
    "loading" | "ready" | "locked" | "not_found" | "error"
  >("loading");
  const [accessError, setAccessError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (authStatus === "loading") {
      return;
    }

    let cancelled = false;

    async function verifyAndLoadLesson() {
      setAccessState("loading");
      setAccessError(null);
      try {
        const res = await getLessonDetailApi(lessonSlug);
        if (cancelled) return;
        setServerLesson(hydrateLessonFromServer(res.lesson, initialLesson));
        setAccessState("ready");
      } catch (err) {
        if (cancelled) return;
        setServerLesson(null);
        if (isApiClientError(err) && err.status === 403) {
          setAccessState("locked");
          setAccessError(err.message);
          return;
        }
        if (isApiClientError(err) && err.status === 404) {
          setAccessState("not_found");
          setAccessError(err.message);
          return;
        }
        setAccessState("error");
        setAccessError(
          err instanceof Error
            ? err.message
            : "Gagal memuat materi dari server.",
        );
      }
    }

    void verifyAndLoadLesson();
    return () => {
      cancelled = true;
    };
  }, [authStatus, initialLesson, lessonSlug, reloadTick, user?.id]);

  const activeLesson = serverLesson ?? initialLesson;
  const worldSlugBack = activeLesson?.worldSlug ?? "html-village";
  const worldNameBack = activeLesson?.worldName ?? "Dunia Belajar";

  return (
    <SectionContainer spacing="md" className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <ButtonLink
          href={activeLesson ? `/worlds/${worldSlugBack}` : "/worlds"}
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
        >
          Kembali ke {activeLesson ? worldNameBack : "World Map"}
        </ButtonLink>
        <ButtonLink
          href="/dashboard"
          variant="ghost"
          size="sm"
          leftIcon={<LayoutDashboard className="h-4 w-4" aria-hidden="true" />}
        >
          Dashboard
        </ButtonLink>
      </div>

      {authStatus === "loading" || accessState === "loading" ? (
        <LoadingState
          variant="panel"
          label={`Memuat materi ${activeLesson?.title ?? lessonSlug}...`}
        />
      ) : accessState === "not_found" || !activeLesson ? (
        <EmptyState
          title="Materi Story Lesson tidak ditemukan"
          description={
            accessError ||
            "Materi ini belum dipublikasikan atau URL yang Anda buka tidak tersedia."
          }
          action={
            <ButtonLink href="/worlds" variant="primary" size="sm">
              Lihat Peta Dunia
            </ButtonLink>
          }
        />
      ) : accessState === "locked" ? (
        <Card variant="pixel-framed" padding="lg" className="space-y-4">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-text">
                Dunia Materi Ini Masih Terkunci
              </h1>
              <p className="text-sm text-muted">
                {accessError ||
                  "Selesaikan dunia sebelumnya terlebih dahulu untuk membuka materi ini."}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/worlds" variant="primary" size="sm">
              Lihat Peta Dunia
            </ButtonLink>
            <ButtonLink href="/dashboard" variant="secondary" size="sm">
              Kembali ke Dashboard
            </ButtonLink>
          </div>
        </Card>
      ) : accessState === "error" ? (
        <ErrorState
          title="Gagal memuat Story Lesson"
          message={
            accessError ||
            "Tidak dapat memuat detail materi dari server. Silakan coba lagi."
          }
          onRetry={() => setReloadTick((prev) => prev + 1)}
        />
      ) : (
        <>
          <StoryIntro lesson={activeLesson} />
          <CharacterDialogue dialogue={activeLesson.dialogue} />
          <LearningObjectives objectives={activeLesson.objectives} />
          <ConceptExplanation explanations={activeLesson.explanations} />
          <CodeVisualExample example={activeLesson.codeExample} />
          <QuickPractice
            key={activeLesson.slug}
            lessonSlug={activeLesson.slug}
            practice={activeLesson.quickPractice}
          />
          <LessonNavigation
            lesson={activeLesson}
            prevLesson={prevLesson}
            nextLesson={nextLesson}
          />
        </>
      )}
    </SectionContainer>
  );
}
