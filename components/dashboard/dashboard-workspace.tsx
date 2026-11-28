"use client";

import { CheckCircle2, Cloud, Info, LogIn, Sparkles, UserPlus, X } from "lucide-react";
import { usePlayerPreview } from "@/components/hud";
import { Badge, ButtonLink, ErrorState, SectionContainer } from "@/components/ui";
import { getDashboardWorldCards } from "@/lib/curriculum";
import { ActiveQuestCard } from "./active-quest-card";
import { ContinueAdventureBanner } from "./continue-adventure-banner";
import { DashboardLoadingSkeleton } from "./dashboard-loading-skeleton";
import { NextStepRecommendation } from "./next-step-recommendation";
import { PlayerProfileCard } from "./player-profile-card";
import { RecentAchievementsCard } from "./recent-achievements-card";
import { WorldProgressList } from "./world-progress-list";

/**
 * Orkestrator tampilan Dashboard Pemain yang tersinkron ke server (akun) atau penyimpanan lokal (Mode Tamu).
 */
export function DashboardWorkspace() {
  const {
    authStatus,
    mode,
    user,
    apiError,
    lastMergeNotice,
    dismissMergeNotice,
    retrySync,
    profile,
  } = usePlayerPreview();

  const worldCards = getDashboardWorldCards(profile);

  return (
    <SectionContainer spacing="md" className="space-y-6 sm:space-y-8">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={mode === "authenticated" ? "primary" : "neutral"}
            pixel
            icon={<Cloud className="h-3 w-3" />}
          >
            {mode === "authenticated" ? "TERSINKRON SERVER" : "MODE TAMU LOKAL"}
          </Badge>
          {user && (
            <Badge variant="neutral" className="font-mono text-[11px]">
              {user.email}
            </Badge>
          )}
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
          Dashboard Pemain
        </h1>
        <p className="text-sm text-muted sm:text-base">
          Pantau level, perolehan XP, progres dunia belajar, dan langkah selanjutnya dalam satu tampilan.
        </p>
      </div>

      {authStatus === "loading" && <DashboardLoadingSkeleton />}

      {authStatus === "error" && (
        <ErrorState
          title="Gagal memuat Dashboard"
          message={
            apiError ||
            "Tidak dapat mengambil data progres dari server. Periksa koneksi lalu coba lagi."
          }
          onRetry={() => void retrySync()}
        />
      )}

      {authStatus === "ready" && (
        <div className="space-y-6 sm:space-y-8">
          {lastMergeNotice && (
            <div
              role="status"
              data-testid="guest-merge-banner"
              className="flex flex-col gap-3 rounded-2xl border border-primary/50 bg-primary/10 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <p className="text-text">
                  <strong className="font-bold">
                    Progres Mode Tamu Berhasil Digabungkan!
                  </strong>{" "}
                  Sebanyak {lastMergeNotice.mergedLessons} materi dan{" "}
                  {lastMergeNotice.mergedQuests} quest disinkronkan ke akunmu
                  {lastMergeNotice.totalXpAwarded > 0
                    ? ` (+${lastMergeNotice.totalXpAwarded} XP).`
                    : "."}
                </p>
              </div>
              <button
                type="button"
                onClick={dismissMergeNotice}
                aria-label="Tutup pemberitahuan penggabungan progres"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-muted hover:text-text"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {mode === "guest" && (
            <div
              role="note"
              data-testid="guest-mode-banner"
              className="flex flex-col gap-4 rounded-2xl border border-secondary/45 bg-info-surface/55 p-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex items-start gap-3">
                <Info
                  className="mt-0.5 h-5 w-5 shrink-0 text-secondary"
                  aria-hidden="true"
                />
                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="font-bold text-text">
                    Kamu sedang mencoba dalam Mode Tamu (Penyimpanan Browser)
                  </p>
                  <p className="text-muted">
                    Materi, quest awal, dan kode dicatat sementara di browser ini.
                    Daftar atau masuk gratis agar XP, achievement, dan solusi
                    HTML/CSS tersimpan permanen di server dan otomatis tergabung.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <ButtonLink
                  href="/register?next=%2Fdashboard"
                  variant="primary"
                  size="sm"
                  leftIcon={<UserPlus className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Daftar Akun Gratis
                </ButtonLink>
                <ButtonLink
                  href="/login?next=%2Fdashboard"
                  variant="secondary"
                  size="sm"
                  leftIcon={<LogIn className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Masuk
                </ButtonLink>
              </div>
            </div>
          )}

          {mode === "authenticated" && (
            <div
              role="status"
              data-testid="auth-sync-banner"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/35 bg-surface/85 px-4 py-2.5 text-xs text-muted"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>
                  Data progres, XP, level, kode quest, dan achievement tersinkron otomatis ke akun <strong className="text-text">{user?.email}</strong>.
                </span>
              </span>
            </div>
          )}

          <div className="space-y-8">
            {/* Baris atas: Aksi Lanjutkan & Kartu Profil Pemain */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ContinueAdventureBanner target={profile.continueTarget} />
              </div>
              <div className="lg:col-span-5">
                <PlayerProfileCard profile={profile} />
              </div>
            </div>

            {/* Baris utama: Progres Dunia & Panduan/Quest/Achievement */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <WorldProgressList worlds={worldCards} />
              </div>
              <div className="space-y-6 lg:col-span-5">
                <NextStepRecommendation nextStep={profile.nextStep} />
                <ActiveQuestCard quests={profile.activeQuests} />
                <RecentAchievementsCard achievements={profile.recentAchievements} />
              </div>
            </div>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}
