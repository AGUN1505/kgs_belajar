"use client";

import { useRef, type KeyboardEvent } from "react";
import Image from "next/image";
import { StatusBadge } from "@/components/ui";
import type { DashboardWorldCardItem } from "@/lib/curriculum";
import type { WorldSlug } from "@/types/curriculum";
import { WorldHotspot } from "./world-hotspot";

export interface InteractiveWorldMapProps {
  worlds: readonly DashboardWorldCardItem[];
  selectedWorldSlug: WorldSlug;
  onSelectWorld: (slug: WorldSlug) => void;
}

/**
 * Kanvas peta dunia bergaya game dengan latar SVG pixel terpisah dari tombol hotspot interaktif.
 */
export function InteractiveWorldMap({
  worlds,
  selectedWorldSlug,
  onSelectWorld,
}: InteractiveWorldMapProps) {
  const hotspotRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleHotspotKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | undefined;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % worlds.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + worlds.length) % worlds.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = worlds.length - 1;
    }

    if (nextIndex !== undefined) {
      event.preventDefault();
      const targetWorld = worlds[nextIndex];
      onSelectWorld(targetWorld.world.slug);
      hotspotRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div className="hidden space-y-3 md:block">
      <div
        role="region"
        aria-label="Peta interaktif dunia belajar"
        className="relative aspect-[16/10] w-full rounded-2xl border-2 border-border-strong bg-surface pixel-frame"
      >
        {/* Lapisan dekoratif terpisah — overflow-hidden hanya di sini agar focus ring hotspot tidak terpotong */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
          <Image
            src="/assets/pixel/world-map-backdrop.svg"
            alt=""
            aria-hidden="true"
            width={960}
            height={600}
            unoptimized
            preload
            className="pixel-art block h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg/45 via-transparent to-bg/25" />
        </div>

        {/* Lapisan kontrol hotspot independen */}
        <div className="relative z-10 h-full w-full">
          {worlds.map((item, index) => (
            <WorldHotspot
              key={item.world.slug}
              item={item}
              isSelected={item.world.slug === selectedWorldSlug}
              onSelect={() => onSelectWorld(item.world.slug)}
              buttonRef={(el) => {
                hotspotRefs.current[index] = el;
              }}
              onKeyDown={(e) => handleHotspotKeyDown(e, index)}
            />
          ))}
        </div>
      </div>

      {/* Legenda status & petunjuk navigasi keyboard */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status="completed" />
          <StatusBadge status="in_progress" />
          <StatusBadge status="available" />
          <StatusBadge status="locked" />
        </div>
        <p className="text-xs text-muted">
          Gunakan <kbd className="rounded border border-border-strong bg-bg px-1.5 py-0.5 font-mono text-[11px] text-text">Tab</kbd> atau tombol panah untuk berpindah dunia.
        </p>
      </div>
    </div>
  );
}
