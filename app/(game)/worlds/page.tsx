import type { Metadata } from "next";
import { WorldMapWorkspace } from "@/components/world-map";
import { SITE_BRAND } from "@/data/brand";

export const metadata: Metadata = {
  title: `World Map — ${SITE_BRAND.name}`,
  description:
    "Peta dunia belajar HTML & CSS interaktif lengkap dengan status, syarat pembukaan, dan daftar aksesibel.",
};

/**
 * Halaman Peta Dunia Belajar interaktif (Fase 5).
 */
export default function WorldsPage() {
  return <WorldMapWorkspace />;
}
