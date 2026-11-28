import type { Metadata } from "next";
import { DesignSystemShowcase } from "@/components/design-system/design-system-showcase";
import { SITE_BRAND } from "@/data/brand";

export const metadata: Metadata = {
  title: `Design System — ${SITE_BRAND.name}`,
  description: "Fondasi token visual, tipografi, dan komponen UI dasar.",
};

export default function DesignSystemPage() {
  return <DesignSystemShowcase />;
}
