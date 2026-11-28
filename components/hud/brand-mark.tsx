import Link from "next/link";
import { SITE_BRAND } from "@/data/brand";
import { cn } from "@/lib/cn";

export interface BrandMarkProps {
  href?: string;
  compact?: boolean;
  showPlaceholderBadge?: boolean;
  className?: string;
}

/**
 * Penanda identitas netral (placeholder) hingga nama produk, logo, dan domain final diputuskan.
 */
export function BrandMark({
  href = "/",
  compact = false,
  showPlaceholderBadge = true,
  className,
}: BrandMarkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5 rounded-lg py-1 pr-2 transition-colors hover:opacity-90",
        className,
      )}
    >
      {/* Emblem pixel 16x16 terpisah sebagai aksen game */}
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/45 bg-surface-elevated pixel-frame"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 16 16"
          fill="none"
          className="pixel-art"
          shapeRendering="crispEdges"
        >
          <rect x="2" y="2" width="12" height="12" fill="#1F2937" />
          <rect x="2" y="2" width="12" height="2" fill="#69D391" />
          <rect x="4" y="6" width="2" height="2" fill="#78BCEB" />
          <rect x="3" y="8" width="2" height="2" fill="#78BCEB" />
          <rect x="4" y="10" width="2" height="2" fill="#78BCEB" />
          <rect x="10" y="6" width="2" height="2" fill="#F4C96B" />
          <rect x="11" y="8" width="2" height="2" fill="#F4C96B" />
          <rect x="10" y="10" width="2" height="2" fill="#F4C96B" />
          <rect x="7" y="7" width="2" height="4" fill="#A78BFA" />
        </svg>
      </span>

      <span className="flex flex-col leading-tight">
        <span className="whitespace-nowrap text-sm font-bold tracking-tight text-text sm:text-base">
          {compact ? SITE_BRAND.compactName : SITE_BRAND.name}
        </span>
        {showPlaceholderBadge && (
          <span className="whitespace-nowrap font-pixel text-[10px] tracking-wide text-muted">
            {SITE_BRAND.badgeTag} • {SITE_BRAND.placeholderNote}
          </span>
        )}
      </span>
    </Link>
  );
}
