import { Compass, Sparkles } from "lucide-react";
import { PixelHeroScene } from "@/components/pixel";
import { Badge, buttonStyles, SectionContainer } from "@/components/ui";
import { HERO_HIGHLIGHTS } from "@/data/landing";
import { StartAdventureButton } from "./start-adventure-button";

/**
 * Bagian Hero Adventure Landing Page dengan ajakan belajar ramah pemula dan adegan pixel art.
 */
export function HeroAdventure() {
  return (
    <section aria-labelledby="hero-heading" className="relative overflow-x-clip">
      <SectionContainer spacing="lg" className="pt-10 sm:pt-14 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="purple" pixel icon={<Sparkles className="h-3 w-3" />}>
                BELAJAR BERBASIS GAME
              </Badge>
              <Badge variant="primary">Gratis untuk Pemula</Badge>
            </div>

            <div className="space-y-4">
              <h1
                id="hero-heading"
                className="text-3xl font-extrabold tracking-tight text-text sm:text-5xl sm:leading-[1.15]"
              >
                Kuasai HTML &amp; CSS dari Nol Lewat{" "}
                <span className="text-primary">Petualangan Seru</span>
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                Belajar membuat halaman web tidak lagi terasa abstrak. Pahami konsep lewat cerita singkat, tulis HTML &amp; CSS di browser, lihat hasil langsung, dan raih XP di setiap quest.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <StartAdventureButton size="lg">Mulai Petualangan</StartAdventureButton>
              <a
                href="#dunia"
                className={buttonStyles({ variant: "secondary", size: "lg" })}
              >
                <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Jelajahi 5 Dunia</span>
              </a>
            </div>

            <dl className="grid gap-3 border-t border-border pt-6 sm:grid-cols-3">
              {HERO_HIGHLIGHTS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-border bg-surface/75 px-4 py-3"
                >
                  <dt className="text-sm font-bold text-text">{item.label}</dt>
                  <dd className="mt-0.5 text-xs text-muted">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5">
            <PixelHeroScene />
          </div>
        </div>
      </SectionContainer>
    </section>
  );
}
