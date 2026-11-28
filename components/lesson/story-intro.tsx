import { BookOpen, Clock, Sparkles } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import type { StoryLesson } from "@/types/curriculum";

export interface StoryIntroProps {
  lesson: StoryLesson;
}

/**
 * Bagian pembuka cerita chapter yang mengaitkan konsep teknis dengan konteks dunia belajar.
 */
export function StoryIntro({ lesson }: StoryIntroProps) {
  return (
    <Card
      as="section"
      variant="pixel-framed"
      padding="lg"
      aria-labelledby="lesson-title-heading"
      className="bg-surface-elevated space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary" pixel>
            {lesson.worldName.toUpperCase()} • CH 0{lesson.chapterOrder}
          </Badge>
          <Badge variant="purple" pixel>
            {lesson.storyIntro.settingTag}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-3 py-1 text-xs font-medium text-muted">
            <Clock className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            ±{lesson.estimatedMinutes} menit
          </span>
          <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
            +{lesson.xpReward} XP QUEST
          </Badge>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Story Lesson</span>
        </div>
        <h1
          id="lesson-title-heading"
          className="text-2xl font-extrabold tracking-tight text-text sm:text-4xl"
        >
          {lesson.title}
        </h1>
        <p className="text-base font-bold text-primary">
          {lesson.storyIntro.title}
        </p>
        <p className="max-w-3xl text-base leading-relaxed text-text/90">
          {lesson.storyIntro.narrative}
        </p>
      </div>
    </Card>
  );
}
