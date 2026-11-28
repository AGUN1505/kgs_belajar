import Image from "next/image";
import { cn } from "@/lib/cn";
import type { PlayerAvatarId } from "@/types/player";

export type PixelAvatarSize = "sm" | "md" | "lg";

const AVATAR_ASSET_MAP: Record<PlayerAvatarId, string> = {
  "coder-emerald": "/assets/pixel/avatar-emerald.svg",
  "coder-sky": "/assets/pixel/avatar-sky.svg",
  "coder-gold": "/assets/pixel/avatar-gold.svg",
  "coder-purple": "/assets/pixel/avatar-purple.svg",
};

const AVATAR_FRAME_CLASSES: Record<PixelAvatarSize, string> = {
  sm: "h-8 w-8 rounded-lg",
  md: "h-12 w-12 rounded-xl",
  lg: "h-16 w-16 rounded-2xl",
};

const AVATAR_IMAGE_PX: Record<PixelAvatarSize, number> = {
  sm: 32,
  md: 48,
  lg: 64,
};

export interface PixelAvatarProps {
  avatarId: PlayerAvatarId;
  alt: string;
  size?: PixelAvatarSize;
  className?: string;
}

/**
 * Menampilkan avatar karakter pixel art terstandar untuk HUD dan kartu profil pemain.
 */
export function PixelAvatar({
  avatarId,
  alt,
  size = "md",
  className,
}: PixelAvatarProps) {
  const dimension = AVATAR_IMAGE_PX[size];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 overflow-hidden border border-border-strong bg-surface-elevated pixel-frame",
        AVATAR_FRAME_CLASSES[size],
        className,
      )}
    >
      <Image
        src={AVATAR_ASSET_MAP[avatarId]}
        alt={alt}
        width={dimension}
        height={dimension}
        unoptimized
        className="pixel-art block h-full w-full object-cover"
      />
    </span>
  );
}
