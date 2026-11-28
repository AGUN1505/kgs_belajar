import { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingState, SectionContainer } from "@/components/ui";
import { WorldDetailView } from "@/components/world-map";
import { SITE_BRAND } from "@/data/brand";
import { getAllWorlds, getWorldBySlug } from "@/lib/curriculum";

export const metadata: Metadata = {
  title: `Detail Dunia — ${SITE_BRAND.name}`,
  description: "Daftar chapter pembelajaran HTML & CSS per dunia.",
};

export function generateStaticParams() {
  return getAllWorlds().map((world) => ({
    worldSlug: world.slug,
  }));
}

async function WorldDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ worldSlug: string }>;
}) {
  const { worldSlug } = await paramsPromise;
  const world = getWorldBySlug(worldSlug) ?? null;

  return <WorldDetailView worldSlug={worldSlug} initialWorld={world} />;
}

/**
 * Halaman detail dunia dengan generateStaticParams dan sinkronisasi konten database live.
 */
export default function WorldDetailPage({
  params,
}: {
  params: Promise<{ worldSlug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <SectionContainer spacing="md">
          <LoadingState variant="panel" label="Memuat detail dunia..." />
        </SectionContainer>
      }
    >
      <WorldDetailContent paramsPromise={params} />
    </Suspense>
  );
}
