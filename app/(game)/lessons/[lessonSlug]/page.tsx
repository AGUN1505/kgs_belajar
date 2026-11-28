import { Suspense } from "react";
import type { Metadata } from "next";
import { StoryLessonView } from "@/components/lesson";
import { LoadingState, SectionContainer } from "@/components/ui";
import { SITE_BRAND } from "@/data/brand";
import {
  getAllLessonRouteEntries,
  getLessonAdjacentNav,
  getStoryLessonBySlug,
} from "@/lib/curriculum";

export const metadata: Metadata = {
  title: `Story Lesson — ${SITE_BRAND.name}`,
  description:
    "Pelajaran HTML & CSS berbasis cerita dengan contoh visual dan latihan singkat.",
};

export function generateStaticParams() {
  return getAllLessonRouteEntries().map((entry) => ({
    lessonSlug: entry.lessonSlug,
  }));
}

async function LessonContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ lessonSlug: string }>;
}) {
  const { lessonSlug } = await paramsPromise;
  const lesson = getStoryLessonBySlug(lessonSlug) ?? null;
  const adjacent = lesson
    ? getLessonAdjacentNav(lessonSlug)
    : { prev: null, next: null };

  return (
    <StoryLessonView
      lessonSlug={lessonSlug}
      initialLesson={lesson}
      prevLesson={adjacent.prev}
      nextLesson={adjacent.next}
    />
  );
}

/**
 * Halaman Story Lesson dengan generateStaticParams dan sinkronisasi konten database live.
 */
export default function StoryLessonPage({
  params,
}: {
  params: Promise<{ lessonSlug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <SectionContainer spacing="md">
          <LoadingState variant="panel" label="Memuat materi pelajaran..." />
        </SectionContainer>
      }
    >
      <LessonContent paramsPromise={params} />
    </Suspense>
  );
}
