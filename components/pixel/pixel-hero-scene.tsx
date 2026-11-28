import Image from "next/image";
import { Sparkles } from "lucide-react";
import { Badge, ProgressBar } from "@/components/ui";
import { cn } from "@/lib/cn";

export interface PixelHeroSceneProps {
  className?: string;
}

/**
 * Adegan pixel art hero yang memisahkan ilustrasi SVG statis dari elemen HUD modern di atasnya.
 */
export function PixelHeroScene({ className }: PixelHeroSceneProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border-2 border-border-strong bg-surface p-3 sm:p-4 pixel-frame",
        className,
      )}
    >
      {/* Bar HUD atas terpisah dari aset ilustrasi */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-bg/90 px-3 py-2">
        <span className="font-pixel text-[11px] tracking-wide text-primary">
          DUNIA 01 • HTML VILLAGE
        </span>
        <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
          +50 XP
        </Badge>
      </div>

      {/* Kanvas ilustrasi pixel art */}
      <div className="overflow-hidden rounded-xl border border-border bg-bg">
        <Image
          src="/assets/pixel/hero-adventure.svg"
          alt="Ilustrasi pixel art petualang di HTML Village dengan menara suar kode dan peti XP"
          width={640}
          height={440}
          unoptimized
          preload
          className="pixel-art block h-auto w-full"
        />
      </div>

      {/* Bar status quest di bawah ilustrasi */}
      <div className="mt-3 rounded-xl border border-border bg-bg/90 p-3">
        <ProgressBar
          variant="xp"
          size="sm"
          value={2}
          max={5}
          label="Quest Pertama: Struktur HTML"
          valueText="2 / 5 Langkah"
          pixelValue
        />
      </div>
    </div>
  );
}
