import Image from "next/image";
import { cn } from "@/lib/cn";

export interface PixelWorldArtworkProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Menampilkan ilustrasi pixel art tiap dunia belajar secara terpisah dari kontrol interaktif.
 */
export function PixelWorldArtwork({ src, alt, className }: PixelWorldArtworkProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-bg aspect-[3/2]",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        width={192}
        height={128}
        unoptimized
        className="pixel-art block h-full w-full object-cover"
      />
    </div>
  );
}
