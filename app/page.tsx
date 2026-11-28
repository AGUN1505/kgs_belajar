import { PublicHudNav } from "@/components/hud";
import {
  ExploreWorlds,
  FinalCta,
  HeroAdventure,
  HowToPlay,
  LandingFooter,
  LearningFeatures,
  PlaygroundPreview,
} from "@/components/landing";

/**
 * Halaman utama publik (Landing Page) — Fase 3.
 */
export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      <PublicHudNav />

      <main id="main-content" className="flex-1">
        <HeroAdventure />
        <LearningFeatures />
        <ExploreWorlds />
        <HowToPlay />
        <PlaygroundPreview />
        <FinalCta />
      </main>

      <LandingFooter />
    </div>
  );
}
