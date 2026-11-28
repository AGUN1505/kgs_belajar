import { ArrowRight, Compass } from "lucide-react";
import { Badge, ButtonLink, Card } from "@/components/ui";
import type { NextStepGuidance } from "@/types/player";

export interface NextStepRecommendationProps {
  nextStep: NextStepGuidance;
}

/**
 * Panduan langkah berikutnya agar pemula tahu bagian mana yang harus dibuka selanjutnya.
 */
export function NextStepRecommendation({
  nextStep,
}: NextStepRecommendationProps) {
  return (
    <Card
      as="section"
      variant="elevated"
      padding="md"
      aria-labelledby="next-step-heading"
      className="border-secondary/40"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="secondary" pixel icon={<Compass className="h-3 w-3" />}>
          {nextStep.badgeLabel}
        </Badge>
      </div>

      <h2
        id="next-step-heading"
        className="mt-3 text-lg font-bold tracking-tight text-text"
      >
        {nextStep.title}
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        {nextStep.description}
      </p>

      <div className="mt-4">
        <ButtonLink
          href={nextStep.actionHref}
          variant="secondary"
          size="sm"
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          {nextStep.actionLabel}
        </ButtonLink>
      </div>
    </Card>
  );
}
