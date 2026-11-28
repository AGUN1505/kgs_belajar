"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  BookCheck,
  CheckCircle2,
  Cloud,
  History,
  Info,
  LogIn,
  LogOut,
  RotateCcw,
  Save,
  Sparkles,
  Trophy,
  User,
  UserPlus,
} from "lucide-react";
import { usePlayerPreview } from "@/components/hud";
import { PixelAvatar } from "@/components/pixel";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Dialog,
  EmptyState,
  ErrorState,
  LoadingState,
  ProgressBar,
  SectionContainer,
  StatusBadge,
} from "@/components/ui";
import { WORLDS } from "@/data/worlds";
import { getProgressHistoryApi, type ApiHistoryResponse } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import { getLevelProgress } from "@/lib/gamification";
import type { PlayerAvatarId, PlayerProfilePatch } from "@/types/player";

const AVATAR_CHOICES: ReadonlyArray<{
  id: PlayerAvatarId;
  label: string;
}> = [
  { id: "coder-emerald", label: "Penjelajah Hijau" },
  { id: "coder-sky", label: "Arsitek Biru" },
  { id: "coder-gold", label: "Juara Emas" },
  { id: "coder-purple", label: "Penyihir Ungu" },
];

interface FormStatusNotice {
  tone: "idle" | "saved" | "error";
  message: string;
}

interface ProfileEditFormProps {
  mode: "authenticated" | "guest";
  initialDisplayName: string;
  initialRoleLabel: string;
  initialBio: string;
  initialAvatarId: PlayerAvatarId;
  formStatus: FormStatusNotice;
  onStatusChange: (nextStatus: FormStatusNotice) => void;
  onSaveProfile: (patch: PlayerProfilePatch) => Promise<void>;
  onRequestReset?: () => void;
}

function ProfileEditForm({
  mode,
  initialDisplayName,
  initialRoleLabel,
  initialBio,
  initialAvatarId,
  formStatus,
  onStatusChange,
  onSaveProfile,
  onRequestReset,
}: ProfileEditFormProps) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [roleLabel, setRoleLabel] = useState(initialRoleLabel);
  const [bio, setBio] = useState(initialBio);
  const [avatarId, setAvatarId] = useState<PlayerAvatarId>(initialAvatarId);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedName = displayName.replace(/[<>]/g, "").trim();
    if (cleanedName.length < 2) {
      onStatusChange({
        tone: "error",
        message: "Nama tampilan minimal 2 karakter (tanpa tanda < atau >).",
      });
      return;
    }

    setIsSaving(true);
    try {
      await onSaveProfile({
        displayName: cleanedName,
        roleLabel: roleLabel.trim() || "Petualang Pemula",
        bio,
        avatarId,
      });
      onStatusChange({
        tone: "saved",
        message:
          mode === "authenticated"
            ? "Perubahan profil berhasil disimpan ke server."
            : "Perubahan profil disimpan sementara di browser lokal.",
      });
    } catch (err) {
      onStatusChange({
        tone: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan profil ke server.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      <div>
        <label
          htmlFor="profile-name-input"
          className="block text-xs font-semibold text-text"
        >
          Nama Tampilan
        </label>
        <input
          id="profile-name-input"
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          maxLength={32}
          required
          className="mt-1.5 w-full rounded-xl border border-border bg-bg px-3.5 py-2 text-sm text-text focus:border-secondary focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="profile-role-input"
          className="block text-xs font-semibold text-text"
        >
          Julukan / Fokus Belajar
        </label>
        <input
          id="profile-role-input"
          type="text"
          value={roleLabel}
          onChange={(e) => setRoleLabel(e.target.value)}
          maxLength={36}
          className="mt-1.5 w-full rounded-xl border border-border bg-bg px-3.5 py-2 text-sm text-text focus:border-secondary focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="profile-bio-input"
          className="block text-xs font-semibold text-text"
        >
          Bio Singkat
        </label>
        <textarea
          id="profile-bio-input"
          rows={2}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={160}
          className="mt-1.5 w-full rounded-xl border border-border bg-bg px-3.5 py-2 text-sm text-text focus:border-secondary focus:outline-none"
        />
      </div>

      <fieldset>
        <legend className="text-xs font-semibold text-text">
          Pilih Avatar Karakter
        </legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {AVATAR_CHOICES.map((choice) => {
            const selected = avatarId === choice.id;
            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => setAvatarId(choice.id)}
                aria-pressed={selected}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs transition-colors",
                  selected
                    ? "border-primary bg-primary/15 font-semibold text-text"
                    : "border-border bg-bg/60 text-muted hover:border-border-strong hover:text-text",
                )}
              >
                <PixelAvatar
                  avatarId={choice.id}
                  alt={choice.label}
                  size="sm"
                  className="h-7 w-7 shrink-0"
                />
                <span className="truncate">{choice.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {formStatus.tone !== "idle" && (
        <p
          role="status"
          aria-live="polite"
          data-testid="profile-form-status"
          className={
            formStatus.tone === "error"
              ? "rounded-lg border border-danger/50 bg-danger/10 px-3 py-2 text-xs text-danger"
              : "rounded-lg border border-primary/50 bg-primary/10 px-3 py-2 text-xs text-primary"
          }
        >
          {formStatus.message}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={isSaving}
          loadingText="Menyimpan..."
          leftIcon={<Save className="h-4 w-4" />}
        >
          Simpan Perubahan
        </Button>

        {mode === "guest" && onRequestReset && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<RotateCcw className="h-4 w-4" />}
            onClick={onRequestReset}
          >
            Reset Data Tamu
          </Button>
        )}
      </div>
    </form>
  );
}

/**
 * Halaman Profil, Statistik Level/XP, Editor Profil ke Server (`PATCH /api/v1/profile`), & Riwayat XP Terpaginasi.
 */
export function ProfileWorkspace() {
  const {
    authStatus,
    mode,
    user,
    apiError,
    progressRevision,
    progressState,
    profile,
    retrySync,
    updateProfileInfo,
    resetGuestProgress,
    logoutAccount,
  } = usePlayerPreview();

  const levelInfo = getLevelProgress(progressState.totalXp);

  const [formStatus, setFormStatus] = useState<FormStatusNotice>({
    tone: "idle",
    message: "",
  });
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const [historyData, setHistoryData] = useState<{
    loadedKey: string;
    items: ApiHistoryResponse["items"];
    nextCursor: string | null;
    error: string | null;
  } | null>(null);
  const [loadingMoreHistory, setLoadingMoreHistory] = useState(false);
  const [historyReloadTick, setHistoryReloadTick] = useState(0);

  const activeHistoryKey =
    authStatus === "ready" && mode === "authenticated" && user
      ? `${user.id}:${progressRevision}:${historyReloadTick}`
      : null;

  useEffect(() => {
    if (!activeHistoryKey) {
      return;
    }

    let cancelled = false;

    async function loadInitialHistory(fetchKey: string) {
      try {
        const res = await getProgressHistoryApi({ limit: 20 });
        if (cancelled) return;
        setHistoryData({
          loadedKey: fetchKey,
          items: res.items,
          nextCursor: res.nextCursor,
          error: null,
        });
      } catch (err) {
        if (cancelled) return;
        setHistoryData({
          loadedKey: fetchKey,
          items: [],
          nextCursor: null,
          error:
            err instanceof Error
              ? err.message
              : "Gagal memuat riwayat aktivitas dari server.",
        });
      }
    }

    void loadInitialHistory(activeHistoryKey);
    return () => {
      cancelled = true;
    };
  }, [activeHistoryKey]);

  const historyIsLoading =
    activeHistoryKey !== null && historyData?.loadedKey !== activeHistoryKey;
  const historyError =
    activeHistoryKey !== null && historyData?.loadedKey === activeHistoryKey
      ? historyData.error
      : null;
  const historyItems =
    activeHistoryKey !== null && historyData?.loadedKey === activeHistoryKey
      ? historyData.items
      : [];
  const historyCursor =
    activeHistoryKey !== null && historyData?.loadedKey === activeHistoryKey
      ? historyData.nextCursor
      : null;

  const handleLoadMoreHistory = useCallback(async () => {
    if (!historyCursor || !activeHistoryKey) return;
    setLoadingMoreHistory(true);
    try {
      const res = await getProgressHistoryApi({
        limit: 20,
        cursor: historyCursor,
      });
      setHistoryData((prev) =>
        prev && prev.loadedKey === activeHistoryKey
          ? {
              loadedKey: activeHistoryKey,
              items: [...prev.items, ...res.items],
              nextCursor: res.nextCursor,
              error: null,
            }
          : prev,
      );
    } catch (err) {
      setHistoryData((prev) =>
        prev && prev.loadedKey === activeHistoryKey
          ? {
              ...prev,
              error:
                err instanceof Error
                  ? err.message
                  : "Gagal memuat halaman riwayat berikutnya.",
            }
          : prev,
      );
    } finally {
      setLoadingMoreHistory(false);
    }
  }, [activeHistoryKey, historyCursor]);

  function handleConfirmGuestReset() {
    resetGuestProgress();
    setFormStatus({
      tone: "saved",
      message: "Progres Mode Tamu berhasil direset ke 0 XP.",
    });
    setResetDialogOpen(false);
  }

  const profileSyncKey = `${mode}|${user?.id ?? "guest"}|${progressState.displayName}|${progressState.roleLabel}|${progressState.avatarId}|${progressState.bio}`;

  const renderedHistory =
    mode === "authenticated"
      ? historyItems.map((entry) => ({
          id: entry.id,
          kind: entry.sourceType,
          title: entry.title,
          xpDelta: entry.xpDelta,
        }))
      : progressState.history.slice(0, 15).map((entry) => ({
          id: entry.id,
          kind: entry.kind,
          title: entry.title,
          xpDelta: entry.xpDelta,
        }));

  return (
    <SectionContainer spacing="md" className="space-y-6 sm:space-y-8">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="purple" pixel icon={<User className="h-3 w-3" />}>
              PROFIL PEMAIN
            </Badge>
            <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
              LVL {levelInfo.level} · {progressState.totalXp} XP
            </Badge>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
            Profil &amp; Riwayat Petualangan
          </h1>
          <p className="max-w-2xl text-sm text-muted sm:text-base">
            Kelola tampilan karakter, pantau progres level, serta tinjau riwayat lesson dan quest yang telah diselesaikan.
          </p>
        </div>

        <ButtonLink
          href="/dashboard"
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
        >
          Kembali ke Dashboard
        </ButtonLink>
      </div>

      {authStatus === "loading" ? (
        <LoadingState variant="panel" label="Memuat data profil pemain..." />
      ) : authStatus === "error" ? (
        <ErrorState
          title="Gagal memuat Profil"
          message={
            apiError ||
            "Tidak dapat terhubung ke server untuk memuat profil pemain."
          }
          onRetry={() => void retrySync()}
        />
      ) : (
        <>
          {mode === "authenticated" && user ? (
            <div
              role="status"
              className="flex flex-col gap-3 rounded-xl border border-primary/40 bg-surface/85 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Cloud className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="text-text">
                  Terhubung sebagai <strong className="font-mono">{user.email}</strong>
                </span>
                <Badge variant="neutral">{user.role}</Badge>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => void logoutAccount()}
                leftIcon={<LogOut className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Keluar dari Akun
              </Button>
            </div>
          ) : (
            <div
              role="note"
              className="flex flex-col gap-3 rounded-xl border border-secondary/45 bg-info-surface/55 px-4 py-3 text-xs leading-relaxed text-muted sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                <span>
                  <strong className="text-text">Mode Tamu (Browser Lokal):</strong>{" "}
                  Profil &amp; progres saat ini tersimpan sementara di browser. Masuk atau daftar untuk menyimpannya permanen lintas perangkat.
                </span>
              </span>
              <div className="flex shrink-0 flex-wrap gap-2">
                <ButtonLink
                  href="/register?next=%2Fprofile"
                  variant="primary"
                  size="sm"
                  leftIcon={<UserPlus className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Daftar
                </ButtonLink>
                <ButtonLink
                  href="/login?next=%2Fprofile"
                  variant="secondary"
                  size="sm"
                  leftIcon={<LogIn className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Masuk
                </ButtonLink>
              </div>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-5">
              <Card variant="pixel-framed" padding="md" className="space-y-4">
                <div className="flex items-center gap-4">
                  <PixelAvatar
                    avatarId={progressState.avatarId}
                    alt={`Avatar ${progressState.displayName}`}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="purple" pixel>
                        LVL {levelInfo.level}
                      </Badge>
                      <Badge variant="gold" pixel>
                        {progressState.totalXp} XP
                      </Badge>
                    </div>
                    <h2
                      className="mt-1.5 truncate text-lg font-extrabold text-text"
                      data-testid="profile-display-name"
                    >
                      {progressState.displayName}
                    </h2>
                    <p className="text-xs font-medium text-secondary">
                      {levelInfo.levelTitle} · {progressState.roleLabel}
                    </p>
                  </div>
                </div>

                {progressState.bio && (
                  <p className="rounded-xl border border-border/80 bg-bg/65 p-3 text-xs leading-relaxed text-muted">
                    {progressState.bio}
                  </p>
                )}

                <ProgressBar
                  variant="xp"
                  value={levelInfo.xpIntoLevel}
                  max={levelInfo.xpNeededForNextLevel}
                  label={
                    levelInfo.isMaxLevel
                      ? "Level Maksimal Tercapai"
                      : `Menuju Level ${levelInfo.level + 1}`
                  }
                  valueText={
                    levelInfo.isMaxLevel
                      ? `${progressState.totalXp} XP`
                      : `${progressState.totalXp} / ${levelInfo.nextLevelMinXp} XP`
                  }
                  pixelValue
                />

                <dl className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-border bg-bg/60 p-2.5">
                    <dt className="flex items-center justify-center gap-1 text-[11px] text-muted">
                      <BookCheck className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                      Lesson
                    </dt>
                    <dd className="mt-1 text-base font-bold text-text">
                      {progressState.completedLessonSlugs.length}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border bg-bg/60 p-2.5">
                    <dt className="flex items-center justify-center gap-1 text-[11px] text-muted">
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      Quest
                    </dt>
                    <dd className="mt-1 text-base font-bold text-text">
                      {progressState.completedQuestSlugs.length}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border bg-bg/60 p-2.5">
                    <dt className="flex items-center justify-center gap-1 text-[11px] text-muted">
                      <Trophy className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                      Lencana
                    </dt>
                    <dd className="mt-1 text-base font-bold text-text">
                      {profile.unlockedAchievementsCount ??
                        progressState.unlockedAchievements.length}
                    </dd>
                  </div>
                </dl>
              </Card>

              <Card as="section" variant="default" padding="md" aria-labelledby="edit-profile-heading">
                <h2 id="edit-profile-heading" className="text-lg font-bold text-text">
                  {mode === "authenticated" ? "Ubah Profil Akun" : "Ubah Profil Tamu"}
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Sesuaikan nama tampilan, julukan belajar, bio, dan avatar pixel karaktermu.
                </p>

                <ProfileEditForm
                  key={profileSyncKey}
                  mode={mode}
                  initialDisplayName={progressState.displayName}
                  initialRoleLabel={progressState.roleLabel}
                  initialBio={progressState.bio}
                  initialAvatarId={progressState.avatarId}
                  formStatus={formStatus}
                  onStatusChange={setFormStatus}
                  onSaveProfile={updateProfileInfo}
                  onRequestReset={
                    mode === "guest" ? () => setResetDialogOpen(true) : undefined
                  }
                />
              </Card>
            </div>

            <div className="space-y-6 lg:col-span-7">
              <Card as="section" variant="default" padding="md" aria-labelledby="world-summary-heading">
                <h2 id="world-summary-heading" className="text-lg font-bold text-text">
                  Ringkasan Progres Dunia
                </h2>
                <ul className="mt-4 space-y-3">
                  {profile.worldProgress.map((wp) => {
                    const world = WORLDS.find((w) => w.slug === wp.worldSlug);
                    if (!world) return null;
                    return (
                      <li
                        key={wp.worldSlug}
                        className="rounded-xl border border-border bg-bg/65 p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-bold text-text">
                            {world.name}
                          </span>
                          <StatusBadge status={wp.status} />
                        </div>
                        <ProgressBar
                          className="mt-2.5"
                          variant={wp.status === "completed" ? "world" : "secondary"}
                          size="sm"
                          value={wp.completedChapters}
                          max={wp.totalChapters}
                          label={`Progres ${world.name}`}
                          valueText={`${wp.completedChapters} / ${wp.totalChapters} Chapter`}
                        />
                      </li>
                    );
                  })}
                </ul>
              </Card>

              <Card
                as="section"
                variant="default"
                padding="md"
                aria-labelledby="history-heading"
                data-testid="profile-history-section"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <History className="h-5 w-5 text-secondary" aria-hidden="true" />
                    <h2 id="history-heading" className="text-lg font-bold text-text">
                      Riwayat Penyelesaian &amp; XP
                    </h2>
                  </div>
                  <Badge variant="neutral">{renderedHistory.length} Aktivitas</Badge>
                </div>

                {mode === "authenticated" && historyIsLoading ? (
                  <LoadingState
                    className="mt-4"
                    variant="list"
                    count={3}
                    label="Memuat riwayat aktivitas..."
                  />
                ) : mode === "authenticated" && historyError ? (
                  <ErrorState
                    className="mt-4"
                    title="Gagal memuat riwayat aktivitas"
                    message={historyError}
                    onRetry={() => setHistoryReloadTick((prev) => prev + 1)}
                  />
                ) : renderedHistory.length === 0 ? (
                  <EmptyState
                    className="mt-4"
                    icon={<History className="h-6 w-6 text-secondary" aria-hidden="true" />}
                    title="Belum ada riwayat aktivitas"
                    description="Selesaikan materi Story Lesson atau Coding Quest pertamamu untuk mencatat perolehan XP di sini."
                    action={
                      <ButtonLink
                        href="/lessons/html-struktur-dokumen"
                        variant="primary"
                        size="sm"
                      >
                        Mulai Chapter 1
                      </ButtonLink>
                    }
                  />
                ) : (
                  <div className="mt-4 space-y-3">
                    <ul className="space-y-2.5">
                      {renderedHistory.map((entry) => (
                        <li
                          key={entry.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-bg/70 px-3.5 py-2.5 text-xs"
                          data-testid={`history-item-${entry.id}`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant={
                                  entry.kind === "achievement"
                                    ? "gold"
                                    : entry.kind === "quest"
                                      ? "primary"
                                      : "secondary"
                                }
                              >
                                {entry.kind === "achievement"
                                  ? "Lencana"
                                  : entry.kind === "quest"
                                    ? "Quest"
                                    : "Lesson"}
                              </Badge>
                              <span className="font-semibold text-text">
                                {entry.title}
                              </span>
                            </div>
                          </div>

                          <Badge variant="gold" pixel>
                            +{entry.xpDelta} XP
                          </Badge>
                        </li>
                      ))}
                    </ul>

                    {mode === "authenticated" && historyCursor && (
                      <div className="flex justify-center pt-1">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          isLoading={loadingMoreHistory}
                          loadingText="Memuat..."
                          onClick={() => void handleLoadMoreHistory()}
                        >
                          Muat Aktivitas Lebih Lama
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </>
      )}

      <Dialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        title="Reset progres Mode Tamu?"
        description="Seluruh catatan materi selesai, quest selesai, draft kode tamu, dan profil sementara di browser ini akan dikembalikan ke 0 XP."
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setResetDialogOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleConfirmGuestReset}
            >
              Ya, Reset ke 0 XP
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted">
          Tindakan ini hanya memengaruhi penyimpanan sementara Mode Tamu di browser ini.
        </p>
      </Dialog>
    </SectionContainer>
  );
}
