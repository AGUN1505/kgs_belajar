import type { Metadata } from "next";
import { ProfileWorkspace } from "@/components/profile";
import { SITE_BRAND } from "@/data/brand";

export const metadata: Metadata = {
  title: `Profil Pemain — ${SITE_BRAND.name}`,
  description:
    "Profil karakter, statistik XP dan level, pengaturan profil lokal, serta riwayat penyelesaian belajar.",
};

/**
 * Halaman Profil & Riwayat penyelesaian pemain (PRD 8.7).
 */
export default function ProfilePage() {
  return <ProfileWorkspace />;
}
