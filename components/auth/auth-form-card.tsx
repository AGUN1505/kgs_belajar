"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Info, LogIn, Sparkles, UserPlus } from "lucide-react";
import { usePlayerPreview } from "@/components/hud";
import { Badge, Button, ButtonLink, Card } from "@/components/ui";
import { isApiClientError } from "@/lib/api-client";
import {
  getGuestDraftsSnapshot,
  getProgressStoreSnapshot,
  getServerGuestDraftsSnapshot,
  getServerProgressStoreSnapshot,
  subscribeProgressStore,
} from "@/lib/progress-store";

export interface AuthFormCardProps {
  mode: "login" | "register";
}

function resolveSafeNextUrl(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/dashboard";
  }
  if (rawNext.startsWith("/login") || rawNext.startsWith("/register")) {
    return "/dashboard";
  }
  return rawNext;
}

/**
 * Form autentikasi Email + Password (`/login` & `/register`) dengan deteksi serta Auto-Merge progres Mode Tamu.
 */
export function AuthFormCard({ mode }: AuthFormCardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = resolveSafeNextUrl(searchParams.get("next"));

  const {
    mode: sessionMode,
    loginWithPassword,
    registerAccount,
  } = usePlayerPreview();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const guestSnapshot = useSyncExternalStore(
    subscribeProgressStore,
    getProgressStoreSnapshot,
    getServerProgressStoreSnapshot,
  );
  const guestDraftsSnapshot = useSyncExternalStore(
    subscribeProgressStore,
    getGuestDraftsSnapshot,
    getServerGuestDraftsSnapshot,
  );

  const guestPendingMerge =
    guestSnapshot.completedLessonSlugs.length > 0 ||
    guestSnapshot.completedQuestSlugs.length > 0 ||
    guestDraftsSnapshot.length > 0
      ? {
          completedLessonSlugs: guestSnapshot.completedLessonSlugs,
          completedQuestSlugs: guestSnapshot.completedQuestSlugs,
          drafts: guestDraftsSnapshot,
        }
      : null;

  const isRegister = mode === "register";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const cleanedEmail = email.trim();
    if (!cleanedEmail || !cleanedEmail.includes("@")) {
      setErrorMessage("Masukkan alamat email yang valid.");
      return;
    }

    if (isRegister) {
      const cleanedName = displayName.replace(/[<>]/g, "").trim();
      if (cleanedName.length < 2) {
        setErrorMessage("Nama tampilan minimal 2 karakter (tanpa tanda < atau >).");
        return;
      }
      if (password.length < 8) {
        setErrorMessage("Password minimal 8 karakter.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Konfirmasi password tidak cocok.");
        return;
      }

      setIsSubmitting(true);
      try {
        await registerAccount({
          displayName: cleanedName,
          email: cleanedEmail,
          password,
        });
        router.push(nextUrl);
        router.refresh();
      } catch (err) {
        if (isApiClientError(err)) {
          setErrorMessage(err.message);
        } else {
          setErrorMessage("Pendaftaran gagal. Silakan coba lagi.");
        }
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!password) {
      setErrorMessage("Masukkan password akun Anda.");
      return;
    }

    setIsSubmitting(true);
    try {
      await loginWithPassword({
        email: cleanedEmail,
        password,
      });
      router.push(nextUrl);
      router.refresh();
    } catch (err) {
      if (isApiClientError(err)) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Proses masuk gagal. Silakan coba lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card variant="pixel-framed" padding="lg" className="mx-auto w-full max-w-md space-y-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={isRegister ? "primary" : "secondary"}
            pixel
            icon={
              isRegister ? (
                <UserPlus className="h-3 w-3" />
              ) : (
                <LogIn className="h-3 w-3" />
              )
            }
          >
            {isRegister ? "BUAT AKUN BARU" : "MASUK AKUN"}
          </Badge>
          <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
            GRATIS
          </Badge>
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-text">
          {isRegister
            ? "Simpan Petualangan Belajarmu"
            : "Lanjutkan Petualangan Belajar"}
        </h1>
        <p className="text-sm leading-relaxed text-muted">
          {isRegister
            ? "Daftar akun gratis agar XP, level, achievement, dan kode HTML/CSS quest tersimpan permanen di server."
            : "Masuk dengan email dan password untuk membuka kembali progres, XP, dan kode terakhir dari perangkat mana pun."}
        </p>
      </div>

      {sessionMode === "authenticated" && (
        <div className="rounded-xl border border-primary/50 bg-primary/10 p-3.5 text-xs text-text">
          <p className="font-semibold">Kamu sudah masuk saat ini.</p>
          <div className="mt-2">
            <ButtonLink href={nextUrl} variant="primary" size="sm">
              Lanjut ke Halaman Belajar
            </ButtonLink>
          </div>
        </div>
      )}

      {guestPendingMerge && (
        <div
          role="status"
          data-testid="auth-guest-merge-preview"
          className="flex items-start gap-2.5 rounded-xl border border-secondary/50 bg-info-surface/65 p-3.5 text-xs leading-relaxed text-text"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
          <div>
            <p className="font-bold">Progres Mode Tamu Terdeteksi</p>
            <p className="mt-0.5 text-muted">
              {guestPendingMerge.completedLessonSlugs.length} materi,{" "}
              {guestPendingMerge.completedQuestSlugs.length} quest selesai, dan{" "}
              {guestPendingMerge.drafts.length} draft kode di browser ini akan
              otomatis digabungkan ke akunmu setelah berhasil{" "}
              {isRegister ? "mendaftar" : "masuk"}.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {isRegister && (
          <div>
            <label
              htmlFor="auth-display-name"
              className="block text-xs font-semibold text-text"
            >
              Nama Tampilan
            </label>
            <input
              id="auth-display-name"
              name="displayName"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={32}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Misal: Budi Penjelajah"
              className="mt-1.5 w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-muted/60 focus:border-secondary focus:outline-none"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-semibold text-text"
          >
            Email
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={120}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@contoh.id"
            className="mt-1.5 w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-muted/60 focus:border-secondary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-xs font-semibold text-text"
          >
            Password
          </label>
          <input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            required
            minLength={isRegister ? 8 : 1}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={
              isRegister ? "Minimal 8 karakter" : "Masukkan password"
            }
            className="mt-1.5 w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-muted/60 focus:border-secondary focus:outline-none"
          />
        </div>

        {isRegister && (
          <div>
            <label
              htmlFor="auth-confirm-password"
              className="block text-xs font-semibold text-text"
            >
              Ulangi Password
            </label>
            <input
              id="auth-confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang password"
              className="mt-1.5 w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-muted/60 focus:border-secondary focus:outline-none"
            />
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            data-testid="auth-error-alert"
            className="rounded-xl border border-danger/55 bg-danger-surface/75 px-3.5 py-2.5 text-xs leading-relaxed text-text"
          >
            {errorMessage}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          isLoading={isSubmitting}
          loadingText={isRegister ? "Mendaftarkan akun..." : "Memeriksa akun..."}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
        >
          {isRegister ? "Daftar & Mulai Belajar" : "Masuk ke Akun"}
        </Button>
      </form>

      <div className="space-y-2.5 border-t border-border pt-4 text-center text-xs text-muted">
        {isRegister ? (
          <p>
            Sudah punya akun?{" "}
            <Link
              href={`/login?next=${encodeURIComponent(nextUrl)}`}
              className="font-semibold text-secondary hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        ) : (
          <p>
            Belum punya akun?{" "}
            <Link
              href={`/register?next=${encodeURIComponent(nextUrl)}`}
              className="font-semibold text-secondary hover:underline"
            >
              Daftar gratis sekarang
            </Link>
          </p>
        )}
        <p>
          <Link href="/dashboard" className="text-muted hover:text-text hover:underline">
            Atau lanjutkan sementara sebagai Tamu →
          </Link>
        </p>
      </div>
    </Card>
  );
}
