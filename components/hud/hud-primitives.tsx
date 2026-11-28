"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface HudBarProps {
  brand: ReactNode;
  nav?: ReactNode;
  actions?: ReactNode;
  mobileTrigger?: ReactNode;
  className?: string;
}

/**
 * Container bar atas bergaya Game HUD untuk navigasi publik maupun area permainan.
 */
export function HudBar({
  brand,
  nav,
  actions,
  mobileTrigger,
  className,
}: HudBarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b border-border bg-bg/92 backdrop-blur-md",
        className,
      )}
    >
      <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-4 lg:gap-5">
          {brand}
          {nav && (
            <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
              {nav}
            </nav>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {actions && <div className="hidden shrink-0 items-center gap-2.5 sm:flex">{actions}</div>}
          {mobileTrigger}
        </div>
      </div>
    </header>
  );
}

export interface HudNavLinkProps {
  href: string;
  label: string;
  icon?: ReactNode;
  isActive?: boolean;
  disabled?: boolean;
  disabledNote?: string;
  onNavigate?: () => void;
  className?: string;
}

/**
 * Item navigasi HUD; bila rute belum aktif (`disabled`), tampil jujur sebagai item non-interaktif.
 */
export function HudNavLink({
  href,
  label,
  icon,
  isActive = false,
  disabled = false,
  disabledNote,
  onNavigate,
  className,
}: HudNavLinkProps) {
  const baseClasses = cn(
    "inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
    isActive
      ? "bg-surface-elevated text-primary border border-primary/40"
      : "text-muted hover:bg-surface hover:text-text border border-transparent",
    className,
  );

  if (disabled) {
    return (
      <span
        aria-disabled="true"
        title={disabledNote ?? "Belum aktif pada tahap ini"}
        className={cn(
          "inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-transparent px-3 py-2 text-sm font-medium text-muted/60 cursor-not-allowed",
          className,
        )}
      >
        {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
        <span>{label}</span>
        {disabledNote && (
          <span className="shrink-0 whitespace-nowrap rounded-md border border-border bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-muted">
            {disabledNote}
          </span>
        )}
      </span>
    );
  }

  if (href.startsWith("#")) {
    return (
      <a
        href={href}
        onClick={() => onNavigate?.()}
        className={baseClasses}
      >
        {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
        <span>{label}</span>
      </a>
    );
  }

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      onNavigate={onNavigate}
      className={baseClasses}
    >
      {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
      <span>{label}</span>
    </Link>
  );
}

export type HudStatTone = "gold" | "primary" | "secondary" | "purple";

const STAT_TONE_CLASSES: Record<HudStatTone, string> = {
  gold: "border-gold/40 bg-warning-surface/65 text-gold",
  primary: "border-primary/40 bg-success-surface/65 text-primary",
  secondary: "border-secondary/40 bg-info-surface/65 text-secondary",
  purple: "border-purple/40 bg-purple/15 text-purple",
};

export interface HudStatPillProps {
  label: string;
  value: string;
  tone?: HudStatTone;
  icon?: ReactNode;
  className?: string;
}

/**
 * Pil indikator ringkas (seperti Level dan XP) menggunakan aksen pixel hanya pada label pendek.
 */
export function HudStatPill({
  label,
  value,
  tone = "gold",
  icon,
  className,
}: HudStatPillProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-xl border px-3 py-1.5",
        STAT_TONE_CLASSES[tone],
        className,
      )}
    >
      {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
      <span className="font-pixel text-[10px] uppercase tracking-wider opacity-90">
        {label}
      </span>
      <span className="text-sm font-bold text-text">{value}</span>
    </div>
  );
}

export interface HudMobileDrawerItem {
  id: string;
  href: string;
  label: string;
  icon?: ReactNode;
  isActive?: boolean;
  disabled?: boolean;
  disabledNote?: string;
}

export interface HudMobileDrawerProps {
  items: HudMobileDrawerItem[];
  footer?: ReactNode;
  menuLabel?: string;
}

/**
 * Drawer navigasi layar kecil yang tertutup otomatis saat navigasi dan kompatibel dengan Next.js <Activity>.
 */
export function HudMobileDrawer({
  items,
  footer,
  menuLabel = "Menu navigasi",
}: HudMobileDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const drawerId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Reset state drawer ketika komponen disembunyikan oleh Next.js <Activity>
  useLayoutEffect(() => {
    return () => {
      setIsOpen(false);
    };
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={drawerId}
        aria-label={isOpen ? "Tutup menu" : "Buka menu"}
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-strong bg-surface text-text transition-colors hover:bg-surface-elevated cursor-pointer"
      >
        {isOpen ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 top-16 z-30 bg-black/60"
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
          />
          <nav
            id={drawerId}
            aria-label={menuLabel}
            className="fixed inset-x-0 top-16 z-40 border-b border-border-strong bg-surface p-4 shadow-2xl shadow-black/60"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1.5">
              {items.map((item) => (
                <HudNavLink
                  key={item.id}
                  href={item.href}
                  label={item.label}
                  icon={item.icon}
                  isActive={item.isActive}
                  disabled={item.disabled}
                  disabledNote={item.disabledNote}
                  onNavigate={() => setIsOpen(false)}
                  className="w-full justify-between"
                />
              ))}

              {footer && (
                <div className="mt-3 border-t border-border pt-3">{footer}</div>
              )}
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
