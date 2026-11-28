import type { ReactNode } from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Tampilan saat data progres, achievement, atau riwayat belum tersedia.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-surface/60 px-6 py-10 text-center",
        className,
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-border-strong bg-surface-elevated text-secondary">
        {icon ?? <Inbox className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h3 className="text-base font-bold text-text">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export interface LoadingStateProps {
  variant?: "card" | "list" | "panel";
  count?: number;
  label?: string;
  className?: string;
}

/**
 * Skeleton loader stabil untuk menghindari pergeseran layout saat memuat konten.
 */
export function LoadingState({
  variant = "card",
  count = 2,
  label = "Memuat konten...",
  className,
}: LoadingStateProps) {
  const items = Array.from({ length: Math.max(count, 1) });

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={cn("space-y-4", className)}
    >
      <span className="sr-only">{label}</span>

      {variant === "panel" && (
        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="h-5 w-1/3 animate-pulse rounded-md bg-surface-elevated" />
          <div className="mt-3 h-4 w-2/3 animate-pulse rounded-md bg-surface-elevated" />
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="h-24 animate-pulse rounded-xl bg-surface-elevated" />
            <div className="h-24 animate-pulse rounded-xl bg-surface-elevated" />
          </div>
        </div>
      )}

      {variant === "card" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-border bg-surface p-5"
            >
              <div className="h-4 w-24 animate-pulse rounded bg-surface-elevated" />
              <div className="mt-3 h-6 w-3/4 animate-pulse rounded bg-surface-elevated" />
              <div className="mt-3 h-3 w-full animate-pulse rounded bg-surface-elevated" />
              <div className="mt-2 h-3 w-5/6 animate-pulse rounded bg-surface-elevated" />
            </div>
          ))}
        </div>
      )}

      {variant === "list" && (
        <div className="space-y-3">
          {items.map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 rounded-xl border border-border bg-surface p-4"
            >
              <div className="h-10 w-10 shrink-0 animate-pulse rounded-lg bg-surface-elevated" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/2 animate-pulse rounded bg-surface-elevated" />
                <div className="h-3 w-1/3 animate-pulse rounded bg-surface-elevated" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

/**
 * Tampilan kesalahan terlokalisasi yang ramah pemula dengan opsi coba lagi.
 */
export function ErrorState({
  title = "Terjadi kendala saat memuat",
  message,
  onRetry,
  retryLabel = "Coba Lagi",
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start gap-4 rounded-2xl border border-danger/45 bg-danger-surface/60 p-5 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger/15 text-danger">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-base font-bold text-text">{title}</h3>
          <p className="mt-1 text-sm text-muted">{message}</p>
        </div>
      </div>

      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
        >
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
