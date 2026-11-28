"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  LogIn,
  LogOut,
  Map as MapIcon,
  Shield,
  Trophy,
  User,
  UserPlus,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { Button, ButtonLink } from "@/components/ui";
import { getLevelProgress } from "@/lib/gamification";
import { BrandMark } from "./brand-mark";
import {
  HudBar,
  HudMobileDrawer,
  HudNavLink,
  type HudMobileDrawerItem,
} from "./hud-primitives";
import { HudPlayerStats } from "./hud-player-stats";
import { usePlayerPreview } from "./player-preview-context";

function buildGameNavItems(
  pathname: string,
  isAdmin = false,
): HudMobileDrawerItem[] {
  const items: HudMobileDrawerItem[] = [
    {
      id: "dashboard",
      href: "/dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="h-4 w-4" />,
      isActive: pathname === "/dashboard",
    },
    {
      id: "worlds",
      href: "/worlds",
      label: "World Map",
      icon: <MapIcon className="h-4 w-4" />,
      isActive:
        pathname.startsWith("/worlds") ||
        pathname.startsWith("/lessons") ||
        pathname.startsWith("/play"),
    },
    {
      id: "achievements",
      href: "/achievements",
      label: "Achievements",
      icon: <Trophy className="h-4 w-4" />,
      isActive: pathname.startsWith("/achievements"),
    },
    {
      id: "profile",
      href: "/profile",
      label: "Profile",
      icon: <User className="h-4 w-4" />,
      isActive: pathname.startsWith("/profile"),
    },
  ];

  if (isAdmin) {
    items.push({
      id: "admin",
      href: "/admin",
      label: "Admin CMS",
      icon: <Shield className="h-4 w-4" />,
      isActive: pathname.startsWith("/admin"),
    });
  }

  return items;
}

/**
 * Fallback statis HUD saat Next.js merender shell Suspense untuk segment dinamis.
 */
export function GameHudBarFallback() {
  const staticItems = buildGameNavItems("");

  return (
    <HudBar
      brand={<BrandMark href="/" compact />}
      nav={staticItems.map((item) => (
        <HudNavLink
          key={item.id}
          href={item.href}
          label={item.label}
          icon={item.icon}
          disabled={item.disabled}
          disabledNote={item.disabledNote}
        />
      ))}
    />
  );
}

/**
 * Game HUD Bar aktif untuk seluruh rute area belajar `(game)/*` dengan status autentikasi & tombol Masuk/Keluar.
 */
export function GameHudBar() {
  const pathname = usePathname();
  const { authStatus, mode, user, profile, logoutAccount } = usePlayerPreview();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const levelInfo = getLevelProgress(profile.totalXp);
  const navItems = buildGameNavItems(
    pathname,
    mode === "authenticated" && user?.role === "ADMIN",
  );

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logoutAccount();
    } finally {
      setIsLoggingOut(false);
    }
  }

  const desktopActions =
    authStatus === "loading" ? (
      <div
        aria-label="Memuat status akun"
        className="flex items-center gap-2"
      >
        <div className="h-8 w-20 animate-pulse rounded-xl border border-border bg-surface" />
        <div className="h-8 w-20 animate-pulse rounded-xl border border-border bg-surface" />
      </div>
    ) : (
      <div className="flex items-center gap-2">
        <HudPlayerStats
          avatarId={profile.avatarId}
          displayName={profile.displayName}
          level={levelInfo.level}
          totalXp={profile.totalXp}
        />

        {mode === "authenticated" ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            isLoading={isLoggingOut}
            loadingText="Keluar..."
            data-testid="hud-logout-button"
            leftIcon={<LogOut className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Keluar
          </Button>
        ) : (
          <div className="flex items-center gap-1.5">
            <ButtonLink
              href={`/login?next=${encodeURIComponent(pathname || "/dashboard")}`}
              variant="secondary"
              size="sm"
              data-testid="hud-login-link"
              leftIcon={<LogIn className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Masuk
            </ButtonLink>
            <ButtonLink
              href={`/register?next=${encodeURIComponent(pathname || "/dashboard")}`}
              variant="primary"
              size="sm"
              data-testid="hud-register-link"
              className="hidden xl:inline-flex"
              leftIcon={<UserPlus className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Daftar
            </ButtonLink>
          </div>
        )}
      </div>
    );

  const drawerFooter = (
    <div className="space-y-3">
      <HudPlayerStats
        avatarId={profile.avatarId}
        displayName={profile.displayName}
        level={levelInfo.level}
        totalXp={profile.totalXp}
      />

      {mode === "authenticated" ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          fullWidth
          onClick={handleLogout}
          isLoading={isLoggingOut}
          loadingText="Keluar..."
          leftIcon={<LogOut className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Keluar dari Akun
        </Button>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <ButtonLink
            href={`/login?next=${encodeURIComponent(pathname || "/dashboard")}`}
            variant="secondary"
            size="sm"
            fullWidth
            leftIcon={<LogIn className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Masuk
          </ButtonLink>
          <ButtonLink
            href={`/register?next=${encodeURIComponent(pathname || "/dashboard")}`}
            variant="primary"
            size="sm"
            fullWidth
            leftIcon={<UserPlus className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Daftar
          </ButtonLink>
        </div>
      )}
    </div>
  );

  return (
    <HudBar
      brand={<BrandMark href="/" compact />}
      nav={navItems.map((item) => (
        <HudNavLink
          key={item.id}
          href={item.href}
          label={item.label}
          icon={item.icon}
          isActive={item.isActive}
          disabled={item.disabled}
          disabledNote={item.disabledNote}
        />
      ))}
      actions={desktopActions}
      mobileTrigger={
        <HudMobileDrawer
          items={navItems}
          menuLabel="Navigasi Area Belajar"
          footer={drawerFooter}
        />
      }
    />
  );
}
