import { Compass, Rocket, Sparkles, Terminal } from "lucide-react";
import {
  Badge,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  SectionContainer,
} from "@/components/ui";
import { HOW_TO_PLAY_STEPS, type HowToPlayStep } from "@/data/landing";
import { cn } from "@/lib/cn";

const STEP_ACCENT_CLASSES: Record<HowToPlayStep["accent"], string> = {
  primary: "border-primary/40 bg-success-surface text-primary",
  secondary: "border-secondary/40 bg-info-surface text-secondary",
  purple: "border-purple/40 bg-purple/15 text-purple",
  gold: "border-gold/40 bg-warning-surface text-gold",
};

function renderStepIcon(iconName: HowToPlayStep["iconName"]) {
  switch (iconName) {
    case "compass":
      return <Compass className="h-5 w-5" aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className="h-5 w-5" aria-hidden="true" />;
    case "terminal":
      return <Terminal className="h-5 w-5" aria-hidden="true" />;
    case "rocket":
      return <Rocket className="h-5 w-5" aria-hidden="true" />;
  }
}

/**
 * Bagian alur bermain 4 langkah: Explore, Learn, Practice, Create (#cara-bermain).
 */
export function HowToPlay() {
  return (
    <section
      id="cara-bermain"
      aria-labelledby="how-to-play-heading"
      className="scroll-mt-20 border-t border-border/70 bg-surface/25"
    >
      <SectionContainer spacing="lg" className="space-y-10">
        <div className="max-w-2xl space-y-3">
          <Badge variant="purple" pixel>
            CARA BERMAIN
          </Badge>
          <h2
            id="how-to-play-heading"
            className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl"
          >
            4 Langkah Mudah dari Nol Sampai Bisa
          </h2>
          <p className="text-base text-muted">
            Ikuti siklus belajar Explore, Learn, Practice, dan Create agar teori langsung menempel lewat praktik.
          </p>
        </div>

        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_TO_PLAY_STEPS.map((step) => (
            <li key={step.stepNumber} className="flex">
              <Card variant="elevated" className="flex w-full flex-col">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex h-11 w-11 items-center justify-center rounded-xl border",
                        STEP_ACCENT_CLASSES[step.accent],
                      )}
                    >
                      {renderStepIcon(step.iconName)}
                    </span>
                    <span className="font-pixel text-xs text-gold">
                      STEP {step.stepNumber}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Badge variant={step.accent}>{step.keyLabel}</Badge>
                  </div>
                  <CardTitle className="mt-2">{step.title}</CardTitle>
                  <CardDescription>{step.description}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ol>
      </SectionContainer>
    </section>
  );
}
