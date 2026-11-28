import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import Link, { type LinkProps } from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-ink hover:bg-primary-hover shadow-[0_3px_0_0_#2f7a4d] active:translate-y-[1px] active:shadow-[0_2px_0_0_#2f7a4d]",
  secondary:
    "bg-surface-elevated text-text border border-border-strong hover:border-secondary/60 hover:bg-surface-elevated/90",
  ghost:
    "bg-transparent text-text hover:bg-surface-elevated",
  danger:
    "bg-danger-surface text-danger border border-danger/45 hover:bg-danger/20",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-sm gap-1.5",
  md: "min-h-11 px-4 text-sm sm:text-base gap-2",
  lg: "min-h-12 px-6 text-base gap-2.5",
};

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Menghasilkan class styling konsisten untuk Button dan ButtonLink.
 */
export function buttonStyles({
  variant = "primary",
  size = "md",
  fullWidth = false,
  disabled = false,
  className,
}: ButtonStyleOptions = {}): string {
  return cn(
    "inline-flex items-center justify-center rounded-xl font-semibold transition-colors select-none cursor-pointer",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && "w-full",
    disabled && "opacity-50 cursor-not-allowed pointer-events-none shadow-none",
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

/**
 * Tombol aksi utama dengan dukungan state default, hover, focus-visible, disabled, dan loading.
 */
export function Button({
  type = "button",
  variant = "primary",
  size = "md",
  fullWidth = false,
  isLoading = false,
  loadingText,
  disabled = false,
  leftIcon,
  rightIcon,
  className,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={buttonStyles({
        variant,
        size,
        fullWidth,
        disabled: isDisabled,
        className,
      })}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      <span>{isLoading && loadingText ? loadingText : children}</span>
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
}

export interface ButtonLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">,
    Pick<LinkProps, "href" | "prefetch" | "replace" | "scroll"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  disabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  onNavigate?: LinkProps["onNavigate"];
}

/**
 * Tautan bergaya Button; jika `disabled` bernilai true, merender teks non-interaktif jujur alih-alih link mati.
 */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  fullWidth = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className,
  children,
  prefetch,
  replace,
  scroll,
  onNavigate,
  ...props
}: ButtonLinkProps) {
  const classes = buttonStyles({
    variant,
    size,
    fullWidth,
    disabled,
    className,
  });

  if (disabled) {
    return (
      <span aria-disabled="true" className={classes}>
        {leftIcon && <span className="shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </span>
    );
  }

  return (
    <Link
      href={href}
      prefetch={prefetch}
      replace={replace}
      scroll={scroll}
      onNavigate={onNavigate}
      className={classes}
      {...props}
    >
      {leftIcon && <span className="shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </Link>
  );
}
