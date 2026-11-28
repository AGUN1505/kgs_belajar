import Image from "next/image";
import { cn } from "@/lib/cn";
import type { LessonCharacterId } from "@/types/curriculum";

const PORTRAIT_MAP: Record<LessonCharacterId, string> = {
  aria: "/assets/pixel/npc-aria.svg",
  bima: "/assets/pixel/npc-bima.svg",
};

const PORTRAIT_TONE_MAP: Record<LessonCharacterId, string> = {
  aria: "border-primary/50 bg-success-surface/60",
  bima: "border-secondary/50 bg-info-surface/60",
};

const SIZE_CLASSES = {
  sm: "h-12 w-12",
  md: "h-14 w-14",
  lg: "h-16 w-16",
} as const;

const SIZE_PX = {
  sm: 48,
  md: 56,
  lg: 64,
} as const;

export interface PixelCharacterPortraitProps {
  characterId: LessonCharacterId;
  name: string;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}

/**
 * Menampilkan potret karakter NPC pixel art sebagai konteks cerita pada Story Lesson.
 */
export function PixelCharacterPortrait({
  characterId,
  name,
  size = "md",
  className,
}: PixelCharacterPortraitProps) {
  const px = SIZE_PX[size];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 overflow-hidden rounded-xl border-2 pixel-frame",
        PORTRAIT_TONE_MAP[characterId],
        SIZE_CLASSES[size],
        className,
      )}
    >
      <Image
        src={PORTRAIT_MAP[characterId]}
        alt={`Potret pemandu belajar ${name}`}
        width={px}
        height={px}
        unoptimized
        className="pixel-art block h-full w-full object-cover"
      />
    </span>
  );
}
