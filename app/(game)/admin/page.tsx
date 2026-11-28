import type { Metadata } from "next";
import { AdminWorkspace } from "@/components/admin";
import { SITE_BRAND } from "@/data/brand";

export const metadata: Metadata = {
  title: `Admin CMS | ${SITE_BRAND.name}`,
  description:
    "Panel manajemen kurikulum HTML & CSS (Dunia, Chapter, Story Lesson, Coding Quest, dan Test Cases) untuk Admin.",
};

export default function AdminPage() {
  return <AdminWorkspace />;
}
