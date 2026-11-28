import type { Metadata } from "next";
import { AchievementsWorkspace } from "@/components/profile";
import { SITE_BRAND } from "@/data/brand";

export const metadata: Metadata = {
  title: `Achievements — ${SITE_BRAND.name}`,
  description:
    "Daftar lengkap lencana achievement, progres kriteria, serta bonus XP pemain.",
};

/**
 * Halaman Achievements pemain (PRD 8.7).
 */
export default function AchievementsPage() {
  return <AchievementsWorkspace />;
}
