import { CheckCircle2, Target } from "lucide-react";
import { Card } from "@/components/ui";

export interface LearningObjectivesProps {
  objectives: readonly string[];
}

/**
 * Daftar poin tujuan belajar yang terukur untuk setiap Story Lesson.
 */
export function LearningObjectives({ objectives }: LearningObjectivesProps) {
  return (
    <Card
      as="section"
      variant="default"
      padding="md"
      aria-labelledby="objectives-heading"
    >
      <div className="flex items-center gap-2">
        <Target className="h-5 w-5 text-primary" aria-hidden="true" />
        <h2
          id="objectives-heading"
          className="text-lg font-bold tracking-tight text-text"
        >
          Tujuan Pembelajaran
        </h2>
      </div>

      <ul className="mt-4 space-y-2.5">
        {objectives.map((goal) => (
          <li key={goal} className="flex items-start gap-3 text-base text-text/90">
            <CheckCircle2
              className="mt-1 h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span className="leading-relaxed">{goal}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
