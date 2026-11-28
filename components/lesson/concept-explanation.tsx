import { BookText, Lightbulb } from "lucide-react";
import { Card } from "@/components/ui";
import type { LessonExplanationBlock } from "@/types/curriculum";

export interface ConceptExplanationProps {
  explanations: readonly LessonExplanationBlock[];
}

/**
 * Bagian penjelasan konsep inti dalam Bahasa Indonesia ramah pemula (minimal 16px, non-pixel).
 */
export function ConceptExplanation({ explanations }: ConceptExplanationProps) {
  return (
    <section aria-labelledby="concept-explanation-heading" className="space-y-4">
      <div className="flex items-center gap-2">
        <BookText className="h-5 w-5 text-secondary" aria-hidden="true" />
        <h2
          id="concept-explanation-heading"
          className="text-xl font-bold tracking-tight text-text"
        >
          Penjelasan Konsep
        </h2>
      </div>

      <div className="space-y-4">
        {explanations.map((block) => (
          <Card key={block.heading} as="article" variant="default" padding="md">
            <h3 className="text-lg font-bold text-text">{block.heading}</h3>

            <div className="mt-3 max-w-3xl space-y-3">
              {block.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-base leading-relaxed text-text/90"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {block.codeInline && block.codeInline.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {block.codeInline.map((snippet) => (
                  <code
                    key={snippet}
                    className="rounded-lg border border-border-strong bg-bg px-2.5 py-1 font-mono text-xs font-semibold text-secondary sm:text-sm"
                  >
                    {snippet}
                  </code>
                ))}
              </div>
            )}

            {block.tip && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-gold/35 bg-warning-surface/45 p-3.5">
                <Lightbulb
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                  aria-hidden="true"
                />
                <p className="text-sm leading-relaxed text-text/90">
                  <strong className="text-gold">Tips Pemula:</strong>{" "}
                  {block.tip}
                </p>
              </div>
            )}
          </Card>
        ))}
      </div>
    </section>
  );
}
