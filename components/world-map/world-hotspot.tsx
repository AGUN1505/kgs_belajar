"use client";

import type { KeyboardEvent } from "react";
import { CheckCircle2, Compass, Lock, PlayCircle } from "lucide-react";
import type { DashboardWorldCardItem } from "@/lib/curriculum";
import { cn } from "@/lib/cn";
import type { WorldProgressStatus } from "@/types/player";

const STATUS_LABELS: Record<WorldProgressStatus, string> = {
  completed: "Selesai",
  in_progress: "Berlangsung",
  available: "Tersedia",
  locked: "Terkunci",
};

const NODE_STYLE_MAP: Record<WorldProgressStatus, string> = {
  completed:
    "border-2 border-primary bg-success-surface text-primary shadow-[0_0_0_2px_rgba(17,24,39,0.8)]",
  in_progress:
    "border-2 border-purple bg-purple/25 text-purple shadow-[0_0_0_2px_rgba(17,24,39,0.8)]",
  available:
    "border-2 border-secondary bg-info-surface text-secondary shadow-[0_0_0_2px_rgba(17,24,39,0.8)]",
  locked:
    "border-2 border-dashed border-border-strong bg-surface text-muted shadow-[0_0_0_2px_rgba(17,24,39,0.8)]",
};

const PILL_BADGE_MAP: Record<WorldProgressStatus, string> = {
  completed: "text-primary",
  in_progress: "text-purple",
  available: "text-secondary",
  locked: "text-muted",
};

function renderStatusIcon(status: WorldProgressStatus) {
  switch (status) {
    case "completed":
      return <CheckCircle2 className="h-5 w-5" aria-hidden="true" />;
    case "in_progress":
      return <PlayCircle className="h-5 w-5" aria-hidden="true" />;
    case "available":
      return <Compass className="h-5 w-5" aria-hidden="true" />;
    case "locked":
      return <Lock className="h-4 w-4" aria-hidden="true" />;
  }
}

export interface WorldHotspotProps {
  item: DashboardWorldCardItem;
  isSelected: boolean;
  onSelect: () => void;
  buttonRef?: (el: HTMLButtonElement | null) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

/**
 * Titik hotspot dunia independen di atas kanvas peta yang dapat diakses keyboard dan tanpa ketergantungan hover.
 */
export function WorldHotspot({
  item,
  isSelected,
  onSelect,
  buttonRef,
  onKeyDown,
}: WorldHotspotProps) {
  const { world, status, completedChapters, totalChapters } = item;
  const statusLabel = STATUS_LABELS[status];

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-pressed={isSelected}
      aria-label={`Dunia ${world.order}: ${world.name}, status ${statusLabel}, progres ${completedChapters} dari ${totalChapters} chapter`}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      style={{
        left: `${world.mapCoordinate.x}%`,
        top: `${world.mapCoordinate.y}%`,
      }}
      className="group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 rounded-xl p-1 transition-transform cursor-pointer"
    >
      <span
        className={cn(
          "relative flex h-11 w-11 items-center justify-center rounded-xl transition-transform group-hover:scale-105 lg:h-12 lg:w-12",
          NODE_STYLE_MAP[status],
          isSelected && "ring-2 ring-gold ring-offset-2 ring-offset-bg scale-105",
        )}
      >
        {renderStatusIcon(status)}
        <span className="absolute -right-1.5 -top-1.5 rounded-md border border-border-strong bg-bg px-1 py-0.5 font-pixel text-[9px] leading-none text-text">
          0{world.order}
        </span>
      </span>

      <span
        className={cn(
          "flex flex-col items-center rounded-lg border px-2 py-1 text-center shadow-lg shadow-black/50 backdrop-blur-xs",
          isSelected
            ? "border-gold bg-surface-elevated"
            : "border-border-strong bg-bg/92 group-hover:border-secondary/60",
        )}
      >
        <span className="whitespace-nowrap text-[11px] font-bold leading-tight text-text lg:text-xs">
          {world.name}
        </span>
        <span
          className={cn(
            "mt-0.5 whitespace-nowrap text-[10px] font-semibold leading-none",
            PILL_BADGE_MAP[status],
          )}
        >
          {statusLabel}
        </span>
      </span>
    </button>
  );
}
