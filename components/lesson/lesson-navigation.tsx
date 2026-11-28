import { ArrowLeft, ArrowRight, Map as MapIcon, Swords } from "lucide-react";
import { ButtonLink, Card } from "@/components/ui";
import type { StoryLesson } from "@/types/curriculum";

export interface LessonNavigationProps {
  lesson: StoryLesson;
  prevLesson: StoryLesson | null;
  nextLesson: StoryLesson | null;
}

/**
 * Bar navigasi bawah Story Lesson menuju Lesson Sebelumnya, Coding Quest, dan Lesson Berikutnya.
 */
export function LessonNavigation({
  lesson,
  prevLesson,
  nextLesson,
}: LessonNavigationProps) {
  return (
    <nav aria-label="Navigasi antar pelajaran">
      <Card variant="elevated" padding="md" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gold">
              {lesson.questSlug
                ? "Siap Mempraktikkan Materi Ini?"
                : "Materi Selesai Dipelajari"}
            </p>
            <p className="mt-0.5 text-sm text-muted">
              {lesson.questSlug ? (
                <>
                  Quest terkait: <strong className="text-text">{lesson.questTitle}</strong> (+{lesson.xpReward} XP)
                </>
              ) : (
                "Coding Quest untuk chapter ini belum dipublikasikan."
              )}
            </p>
          </div>

          {lesson.questSlug ? (
            <ButtonLink
              href={`/play/${lesson.questSlug}`}
              variant="primary"
              size="lg"
              leftIcon={<Swords className="h-4 w-4" aria-hidden="true" />}
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Lanjut ke Quest
            </ButtonLink>
          ) : (
            <ButtonLink
              href={`/worlds/${lesson.worldSlug}`}
              variant="secondary"
              size="lg"
            >
              Kembali ke {lesson.worldName}
            </ButtonLink>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          {prevLesson ? (
            <ButtonLink
              href={`/lessons/${prevLesson.slug}`}
              variant="secondary"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
            >
              Lesson Sebelumnya: {prevLesson.title}
            </ButtonLink>
          ) : (
            <ButtonLink
              href={`/worlds/${lesson.worldSlug}`}
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
            >
              Daftar Chapter {lesson.worldName}
            </ButtonLink>
          )}

          {nextLesson ? (
            <ButtonLink
              href={`/lessons/${nextLesson.slug}`}
              variant="secondary"
              size="sm"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Lesson Berikutnya: {nextLesson.title}
            </ButtonLink>
          ) : (
            <ButtonLink
              href="/worlds"
              variant="secondary"
              size="sm"
              leftIcon={<MapIcon className="h-4 w-4" aria-hidden="true" />}
            >
              Kembali ke World Map
            </ButtonLink>
          )}
        </div>
      </Card>
    </nav>
  );
}
