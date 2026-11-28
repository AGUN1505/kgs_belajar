import type { ComponentPropsWithoutRef, ReactNode } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Compass,
  Lock,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "neutral"
  | "primary"
  | "secondary"
  | "gold"
  | "purple"
  | "danger"
  | "warning";

const BADGE_VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-surface-elevated text-text border-border-strong",
  primary: "bg-success-surface text-primary border-primary/40",
  secondary: "bg-info-surface text-secondary border-secondary/40",
  gold: "bg-gold text-gold-ink border-gold font-bold",
  purple: "bg-purple/15 text-purple border-purple/40",
  danger: "bg-danger-surface text-danger border-danger/45",
  warning: "bg-warning-surface text-warning border-warning/45",
};

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  variant?: BadgeVariant;
  icon?: ReactNode;
  pixel?: boolean;
  children: ReactNode;
}

/**
 * Badge dekoratif atau label pendek; gunakan `pixel` hanya untuk tag/angka pendek.
 */
export function Badge({
  variant = "neutral",
  icon,
  pixel = false,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-none",
        pixel && "font-pixel tracking-wide text-[11px]",
        BADGE_VARIANT_CLASSES[variant],
        className,
      )}
      {...rest}
    >
      {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}

export type LearningStatus =
  | "completed"
  | "available"
  | "in_progress"
  | "locked"
  | "passed"
  | "failed"
  | "coming_soon";

interface StatusConfig {
  variant: BadgeVariant;
  defaultLabel: string;
  icon: ReactNode;
}

const STATUS_MAP: Record<LearningStatus, StatusConfig> = {
  completed: {
    variant: "primary",
    defaultLabel: "Selesai",
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  available: {
    variant: "secondary",
    defaultLabel: "Tersedia",
    icon: <Compass className="h-3.5 w-3.5" />,
  },
  in_progress: {
    variant: "purple",
    defaultLabel: "Berlangsung",
    icon: <PlayCircle className="h-3.5 w-3.5" />,
  },
  locked: {
    variant: "neutral",
    defaultLabel: "Terkunci",
    icon: <Lock className="h-3.5 w-3.5" />,
  },
  passed: {
    variant: "primary",
    defaultLabel: "Lulus",
    icon: <Sparkles className="h-3.5 w-3.5" />,
  },
  failed: {
    variant: "danger",
    defaultLabel: "Perlu Perbaikan",
    icon: <AlertCircle className="h-3.5 w-3.5" />,
  },
  coming_soon: {
    variant: "warning",
    defaultLabel: "Segera Hadir",
    icon: <Clock className="h-3.5 w-3.5" />,
  },
};

export interface StatusBadgeProps {
  status: LearningStatus;
  label?: string;
  className?: string;
}

/**
 * Badge status pembelajaran yang selalu menggabungkan warna, ikon, dan label teks.
 */
export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const config = STATUS_MAP[status];

  return (
    <Badge
      variant={config.variant}
      icon={config.icon}
      className={cn(status === "locked" && "text-muted", className)}
    >
      {label ?? config.defaultLabel}
    </Badge>
  );
}
