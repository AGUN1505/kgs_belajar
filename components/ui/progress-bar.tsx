import { cn } from "@/lib/cn";

export type ProgressVariant = "world" | "xp" | "secondary" | "purple";
export type ProgressSize = "sm" | "md" | "lg";

const FILL_CLASSES: Record<ProgressVariant, string> = {
  world: "bg-primary",
  xp: "bg-gold",
  secondary: "bg-secondary",
  purple: "bg-purple",
};

const TRACK_SIZE_CLASSES: Record<ProgressSize, string> = {
  sm: "h-2",
  md: "h-3",
  lg: "h-4",
};

export interface ProgressBarProps {
  value: number;
  max: number;
  label: string;
  valueText?: string;
  variant?: ProgressVariant;
  size?: ProgressSize;
  showPercentage?: boolean;
  pixelValue?: boolean;
  className?: string;
}

/**
 * Indikator progres aksesibel dengan role="progressbar" untuk XP level maupun progres dunia.
 */
export function ProgressBar({
  value,
  max,
  label,
  valueText,
  variant = "world",
  size = "md",
  showPercentage = false,
  pixelValue = false,
  className,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const clampedValue = Math.min(Math.max(value, 0), safeMax);
  const percentage = Math.round((clampedValue / safeMax) * 100);
  const displayValue = valueText ?? (showPercentage ? `${percentage}%` : `${clampedValue} / ${safeMax}`);

  return (
    <div className={cn("w-full space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="font-medium text-text">{label}</span>
        <span
          className={cn(
            "text-xs text-muted",
            pixelValue && "font-pixel text-[11px] text-gold",
          )}
        >
          {displayValue}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clampedValue}
        aria-valuetext={displayValue}
        className={cn(
          "w-full overflow-hidden rounded-full border border-border bg-bg",
          TRACK_SIZE_CLASSES[size],
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-300",
            FILL_CLASSES[variant],
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
