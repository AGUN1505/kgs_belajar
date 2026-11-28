import { BookOpen, CheckCircle2, Code2, Trophy } from "lucide-react";
import {
  Badge,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  SectionContainer,
} from "@/components/ui";
import { LEARNING_FEATURES, type LearningFeatureItem } from "@/data/landing";
import { cn } from "@/lib/cn";

const ICON_SURFACE_MAP: Record<LearningFeatureItem["accent"], string> = {
  primary: "border-primary/40 bg-success-surface text-primary",
  secondary: "border-secondary/40 bg-info-surface text-secondary",
  gold: "border-gold/40 bg-warning-surface text-gold",
  purple: "border-purple/40 bg-purple/15 text-purple",
};

function renderFeatureIcon(iconName: LearningFeatureItem["iconName"]) {
  switch (iconName) {
    case "book-open":
      return <BookOpen className="h-5 w-5" aria-hidden="true" />;
    case "code-2":
      return <Code2 className="h-5 w-5" aria-hidden="true" />;
    case "check-circle":
      return <CheckCircle2 className="h-5 w-5" aria-hidden="true" />;
    case "trophy":
      return <Trophy className="h-5 w-5" aria-hidden="true" />;
  }
}

/**
 * Bagian ringkasan fitur pembelajaran hibrida (#fitur).
 */
export function LearningFeatures() {
  return (
    <section
      id="fitur"
      aria-labelledby="features-heading"
      className="scroll-mt-20 border-t border-border/70 bg-surface/25"
    >
      <SectionContainer spacing="lg" className="space-y-10">
        <div className="max-w-2xl space-y-3">
          <Badge variant="secondary" pixel>
            FITUR UTAMA
          </Badge>
          <h2
            id="features-heading"
            className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl"
          >
            Dirancang Khusus Agar Pemula Berani Mencoba
          </h2>
          <p className="text-base text-muted">
            Menggabungkan pemahaman konsep bertahap, praktik langsung di browser, dan progres permainan yang terlihat jelas.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LEARNING_FEATURES.map((feature) => (
            <Card key={feature.id} as="article" variant="default" className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex h-11 w-11 items-center justify-center rounded-xl border",
                      ICON_SURFACE_MAP[feature.accent],
                    )}
                  >
                    {renderFeatureIcon(feature.iconName)}
                  </span>
                  <Badge variant={feature.accent} pixel>
                    {feature.badge}
                  </Badge>
                </div>
                <CardTitle className="mt-3">{feature.title}</CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </SectionContainer>
    </section>
  );
}
