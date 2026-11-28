import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type CardVariant = "default" | "elevated" | "interactive" | "pixel-framed";
export type CardPadding = "none" | "sm" | "md" | "lg";

const CARD_VARIANT_CLASSES: Record<CardVariant, string> = {
  default: "bg-surface border border-border",
  elevated: "bg-surface-elevated border border-border-strong shadow-lg shadow-black/25",
  interactive:
    "bg-surface border border-border transition-colors hover:bg-surface-elevated hover:border-secondary/50",
  "pixel-framed":
    "bg-surface border-2 border-border-strong pixel-frame",
};

const CARD_PADDING_CLASSES: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "article" | "section";
  variant?: CardVariant;
  padding?: CardPadding;
  children: ReactNode;
}

/**
 * Kontainer kartu modular untuk panel belajar, dunia, quest, dan ringkasan UI.
 */
export function Card({
  as = "div",
  variant = "default",
  padding = "md",
  className,
  children,
  ...props
}: CardProps) {
  const Component = as;

  return (
    <Component
      className={cn(
        "rounded-2xl",
        CARD_VARIANT_CLASSES[variant],
        CARD_PADDING_CLASSES[padding],
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-lg font-bold tracking-tight text-text", className)}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-sm text-muted leading-relaxed", className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("mt-4", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
