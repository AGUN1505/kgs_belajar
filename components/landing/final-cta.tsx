import { Code2, Sparkles } from "lucide-react";
import { Badge, buttonStyles, Card, SectionContainer } from "@/components/ui";
import { StartAdventureButton } from "./start-adventure-button";

/**
 * Bagian ajakan penutup Landing Page.
 */
export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-heading" className="border-t border-border/70 bg-surface/25">
      <SectionContainer spacing="lg">
        <Card
          variant="pixel-framed"
          padding="lg"
          className="relative overflow-hidden bg-surface-elevated"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
                GRATIS • RAMAH PEMULA
              </Badge>
              <h2
                id="final-cta-heading"
                className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl"
              >
                Siap Menulis Baris HTML &amp; CSS Pertamamu?
              </h2>
              <p className="text-base text-muted">
                Tidak perlu pengalaman coding sebelumnya dan tanpa instalasi alat apa pun. Mulai langkah pertamamu dari HTML Village lalu lanjutkan menuju CSS Workshop.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:shrink-0">
              <StartAdventureButton size="lg">
                Mulai Petualangan Gratis
              </StartAdventureButton>
              <a
                href="#playground"
                className={buttonStyles({ variant: "secondary", size: "lg" })}
              >
                <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Coba Pratinjau Playground</span>
              </a>
            </div>
          </div>
        </Card>
      </SectionContainer>
    </section>
  );
}
