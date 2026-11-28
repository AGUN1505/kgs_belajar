import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ContainerWidth = "narrow" | "default" | "wide";
export type ContainerSpacing = "none" | "sm" | "md" | "lg";

const WIDTH_CLASSES: Record<ContainerWidth, string> = {
  narrow: "max-w-4xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
};

const SPACING_CLASSES: Record<ContainerSpacing, string> = {
  none: "",
  sm: "py-6 sm:py-8",
  md: "py-10 sm:py-14",
  lg: "py-14 sm:py-20",
};

export interface SectionContainerProps extends HTMLAttributes<HTMLElement> {
  as?: "section" | "div" | "main" | "header" | "footer";
  maxWidth?: ContainerWidth;
  spacing?: ContainerSpacing;
  children: ReactNode;
}

/**
 * Pembungkus layout responsif untuk menjaga lebar konten dan padding horizontal konsisten.
 */
export function SectionContainer({
  as = "section",
  maxWidth = "default",
  spacing = "md",
  className,
  children,
  ...props
}: SectionContainerProps) {
  const Component = as;

  return (
    <Component
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        WIDTH_CLASSES[maxWidth],
        SPACING_CLASSES[spacing],
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
