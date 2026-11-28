import type { Metadata } from "next";
import { DashboardWorkspace } from "@/components/dashboard";
import { SITE_BRAND } from "@/data/brand";

export const metadata: Metadata = {
  title: `Dashboard Pemain — ${SITE_BRAND.name}`,
  description:
    "Pantau level, XP, progres dunia belajar, dan lanjutkan pelajaran HTML & CSS.",
};

/**
 * Halaman Dashboard Pemain dengan data mock terpisah (Fase 4).
 */
export default function DashboardPage() {
  return <DashboardWorkspace />;
}
