import type { ReactNode } from "react";
import { Play } from "lucide-react";
import {
  ButtonLink,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/ui";

export interface StartAdventureButtonProps {
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

/**
 * CTA utama Landing Page yang mengarahkan pengunjung langsung menuju Dashboard Pemain (`/dashboard`).
 */
export function StartAdventureButton({
  children = "Mulai Petualangan",
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: StartAdventureButtonProps) {
  return (
    <ButtonLink
      href="/dashboard"
      variant={variant}
      size={size}
      fullWidth={fullWidth}
      className={className}
      leftIcon={<Play className="h-4 w-4" aria-hidden="true" />}
    >
      {children}
    </ButtonLink>
  );
}
