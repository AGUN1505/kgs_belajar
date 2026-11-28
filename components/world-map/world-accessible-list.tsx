"use client";

import { CheckCircle2, Lock } from "lucide-react";
import { PixelWorldArtwork } from "@/components/pixel";
import { Badge, ProgressBar, StatusBadge } from "@/components/ui";
import type { DashboardWorldCardItem } from "@/lib/curriculum";
import { cn } from "@/lib/cn";
import type { WorldSlug } from "@/types/curriculum";

export interface WorldAccessibleListProps {
  worlds: readonly DashboardWorldCardItem[];
  selectedWorldSlug: WorldSlug;
  onSelectWorld: (slug: WorldSlug) => void;
}

/**
 * Daftar kartu dunia vertikal/grid sebagai antarmuka utama di ponsel dan alternatif aksesibel di layar besar.
 */
export function WorldAccessibleList({
  worlds,
  selectedWorldSlug,
  onSelectWorld,
}: WorldAccessibleListProps) {
  return (
    <section aria-labelledby="accessible-world-list-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="accessible-world-list-heading"
            className="text-lg font-bold tracking-tight text-text sm:text-xl"
          >
            Daftar Semua Dunia (Aksesibel)
          </h2>
          <p className="text-xs text-muted sm:text-sm">
            Pilih kartu dunia mana saja untuk melihat detail chapter, syarat pembukaan, dan tombol masuk tanpa perlu mengarahkan kursor.
          </p>
        </div>

        <a
          href="#world-detail-panel"
          className="text-xs font-semibold text-secondary hover:underline md:hidden"
        >
          Lihat Detail Terpilih ↓
        </a>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {worlds.map((item) => {
          const isSelected = item.world.slug === selectedWorldSlug;
          const isLocked = item.status === "locked";

          return (
            <button
              key={item.world.slug}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectWorld(item.world.slug)}
              className={cn(
                "flex flex-col justify-between gap-3 rounded-2xl border p-4 text-left transition-colors cursor-pointer",
                isSelected
                  ? "border-gold bg-surface-elevated ring-2 ring-gold/60"
                  : "border-border bg-surface hover:border-secondary/60 hover:bg-surface-elevated/80",
                isLocked && !isSelected && "opacity-90",
              )}
            >
              <div className="w-full space-y-3">
                <PixelWorldArtwork
                  src={item.world.artworkSrc}
                  alt={item.world.artworkAlt}
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant={item.world.accentTone} pixel>
                    DUNIA 0{item.world.order}
                  </Badge>
                  <StatusBadge status={item.status} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-text">
                    {item.world.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">
                    {item.world.subtitle}
                  </p>
                </div>

                <ProgressBar
                  variant={item.status === "completed" ? "world" : "secondary"}
                  size="sm"
                  value={item.completedChapters}
                  max={item.totalChapters}
                  label="Progres"
                  valueText={`${item.completedChapters}/${item.totalChapters}`}
                />
              </div>

              <div className="flex w-full items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                {isLocked ? (
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
                    <span className="line-clamp-1">{item.world.prerequisiteText}</span>
                  </span>
                ) : (
                  <span className="font-pixel text-[11px] text-gold">
                    +{item.world.xpTotal} XP
                  </span>
                )}

                {isSelected && (
                  <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-gold">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Terpilih
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
