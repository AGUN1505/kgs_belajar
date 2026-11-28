import { Suspense } from "react";
import type { Metadata } from "next";
import { PlaygroundShell } from "@/components/playground";
import { LoadingState, SectionContainer } from "@/components/ui";
import { SITE_BRAND } from "@/data/brand";
import {
  getAllQuestRouteEntries,
  getQuestAdjacentNav,
  getQuestBySlug,
} from "@/lib/curriculum";

export const metadata: Metadata = {
  title: `Coding Playground — ${SITE_BRAND.name}`,
  description:
    "Workspace Coding Playground HTML & CSS terpisah dengan pratinjau langsung di sandbox iframe terisolasi.",
};

export function generateStaticParams() {
  return getAllQuestRouteEntries().map((entry) => ({
    questSlug: entry.questSlug,
  }));
}

async function QuestPlaygroundContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ questSlug: string }>;
}) {
  const { questSlug } = await paramsPromise;
  const quest = getQuestBySlug(questSlug) ?? null;
  const adjacentNav = quest
    ? getQuestAdjacentNav(quest.slug)
    : { prev: null, next: null };

  return (
    <SectionContainer maxWidth="wide" spacing="sm">
      <PlaygroundShell
        key={questSlug}
        questSlug={questSlug}
        initialQuest={quest}
        prevQuest={adjacentNav.prev}
        nextQuest={adjacentNav.next}
      />
    </SectionContainer>
  );
}

/**
 * Halaman Coding Playground HTML & CSS interaktif dengan pemuatan quest live dari database.
 */
export default function PlayQuestPage({
  params,
}: {
  params: Promise<{ questSlug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <SectionContainer maxWidth="wide" spacing="sm">
          <LoadingState variant="card" count={2} label="Memuat Coding Playground..." />
        </SectionContainer>
      }
    >
      <QuestPlaygroundContent paramsPromise={params} />
    </Suspense>
  );
}
