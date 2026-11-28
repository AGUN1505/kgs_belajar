import { ArrowRight, Map as MapIcon, Play, Sparkles } from "lucide-react";
import { Badge, ButtonLink, Card } from "@/components/ui";
import type { ContinueLessonTarget } from "@/types/player";

export interface ContinueAdventureBannerProps {
  target: ContinueLessonTarget;
}

/**
 * Kartu hero Dashboard untuk mengarahkan pemain langsung melanjutkan atau memulai materi.
 */
export function ContinueAdventureBanner({
  target,
}: ContinueAdventureBannerProps) {
  const ctaLabel = target.isFirstTimeStart
    ? "Mulai Lesson Pertama"
    : "Lanjutkan Pelajaran Terakhir";

  return (
    <Card
      as="section"
      variant="pixel-framed"
      padding="lg"
      aria-labelledby="continue-adventure-heading"
      className="flex h-full flex-col justify-between bg-surface-elevated"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" pixel>
              {target.worldName.toUpperCase()} • CH 0{target.chapterOrder}
            </Badge>
            <Badge variant="secondary">
              {target.isFirstTimeStart ? "Langkah Awal" : "Sedang Dipelajari"}
            </Badge>
          </div>
          <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
            +{target.xpReward} XP
          </Badge>
        </div>

        <div className="space-y-2">
          <h2
            id="continue-adventure-heading"
            className="text-xl font-extrabold tracking-tight text-text sm:text-2xl"
          >
            {target.lessonTitle}
          </h2>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            {target.summary}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:flex-wrap">
        <ButtonLink
          href={`/lessons/${target.lessonSlug}`}
          variant="primary"
          size="lg"
          leftIcon={<Play className="h-4 w-4" aria-hidden="true" />}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          {ctaLabel}
        </ButtonLink>

        <ButtonLink
          href="/worlds"
          variant="secondary"
          size="lg"
          leftIcon={<MapIcon className="h-4 w-4" aria-hidden="true" />}
        >
          Buka World Map
        </ButtonLink>
      </div>
    </Card>
  );
}
