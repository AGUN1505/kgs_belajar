"use client";

import { BookOpen, Code2, Compass, LayoutDashboard, LogIn, Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { StartAdventureButton } from "@/components/landing/start-adventure-button";
import { LANDING_NAV_ITEMS } from "@/data/landing";
import { BrandMark } from "./brand-mark";
import {
  HudBar,
  HudMobileDrawer,
  HudNavLink,
  type HudMobileDrawerItem,
} from "./hud-primitives";
import { usePlayerPreview } from "./player-preview-context";

function renderNavIcon(id: string) {
  switch (id) {
    case "fitur":
      return <Sparkles className="h-4 w-4" />;
    case "dunia":
      return <Compass className="h-4 w-4" />;
    case "cara-bermain":
      return <BookOpen className="h-4 w-4" />;
    case "playground":
      return <Code2 className="h-4 w-4" />;
    default:
      return null;
  }
}

/**
 * Navigasi HUD publik untuk Landing Page dengan status Login/Dashboard yang sinkron dengan backend.
 */
export function PublicHudNav() {
  const { mode } = usePlayerPreview();

  const drawerItems: HudMobileDrawerItem[] = LANDING_NAV_ITEMS.map((item) => ({
    id: item.id,
    href: item.href,
    label: item.label,
    icon: renderNavIcon(item.id),
  }));

  return (
    <HudBar
      brand={<BrandMark href="/" compact />}
      nav={LANDING_NAV_ITEMS.map((item) => (
        <HudNavLink
          key={item.id}
          href={item.href}
          label={item.label}
          icon={renderNavIcon(item.id)}
        />
      ))}
      actions={
        <div className="flex items-center gap-2.5">
          {mode === "authenticated" ? (
            <ButtonLink
              href="/dashboard"
              variant="primary"
              size="sm"
              leftIcon={<LayoutDashboard className="h-4 w-4" aria-hidden="true" />}
            >
              Lanjut ke Dashboard
            </ButtonLink>
          ) : (
            <>
              <ButtonLink
                href="/login"
                variant="secondary"
                size="sm"
                leftIcon={<LogIn className="h-4 w-4" aria-hidden="true" />}
              >
                Masuk
              </ButtonLink>
              <StartAdventureButton size="sm">Mulai Petualangan</StartAdventureButton>
            </>
          )}
        </div>
      }
      mobileTrigger={
        <HudMobileDrawer
          items={drawerItems}
          menuLabel="Navigasi Landing Page"
          footer={
            mode === "authenticated" ? (
              <ButtonLink
                href="/dashboard"
                variant="primary"
                size="md"
                fullWidth
                leftIcon={<LayoutDashboard className="h-4 w-4" aria-hidden="true" />}
              >
                Buka Dashboard
              </ButtonLink>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                <StartAdventureButton fullWidth size="md">
                  Mulai Petualangan
                </StartAdventureButton>
                <ButtonLink
                  href="/login"
                  variant="secondary"
                  size="md"
                  fullWidth
                  leftIcon={<LogIn className="h-4 w-4" aria-hidden="true" />}
                >
                  Masuk / Daftar
                </ButtonLink>
              </div>
            )
          }
        />
      }
    />
  );
}
