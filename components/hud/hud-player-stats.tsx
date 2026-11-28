import Link from "next/link";
import { Sparkles } from "lucide-react";
import { PixelAvatar } from "@/components/pixel";
import { cn } from "@/lib/cn";
import type { PlayerAvatarId } from "@/types/player";
import { HudStatPill } from "./hud-primitives";

export interface HudPlayerStatsProps {
  avatarId: PlayerAvatarId;
  displayName: string;
  level: number;
  totalXp: number;
  className?: string;
}

/**
 * Ringkasan status pemain pada Game HUD (avatar mini, Level, dan XP).
 */
export function HudPlayerStats({
  avatarId,
  displayName,
  level,
  totalXp,
  className,
}: HudPlayerStatsProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2 sm:flex-nowrap", className)}>
      <Link
        href="/profile"
        className="hidden items-center gap-2 rounded-xl border border-border bg-surface px-2.5 py-1 transition-colors hover:border-secondary 2xl:flex"
      >
        <PixelAvatar
          avatarId={avatarId}
          alt={`Avatar ${displayName}`}
          size="sm"
          className="h-6 w-6 rounded-md border-0"
        />
        <span className="max-w-32 truncate whitespace-nowrap text-xs font-semibold text-text">
          {displayName}
        </span>
      </Link>
      <HudStatPill label="LVL" value={String(level)} tone="purple" className="shrink-0 whitespace-nowrap" />
      <HudStatPill
        label="XP"
        value={String(totalXp)}
        tone="gold"
        icon={<Sparkles className="h-3.5 w-3.5" />}
        className="shrink-0 whitespace-nowrap"
      />
    </div>
  );
}
