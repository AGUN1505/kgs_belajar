"use client";

import { AlertTriangle, LogIn, X } from "lucide-react";
import { ButtonLink, SectionContainer } from "@/components/ui";
import { usePlayerPreview } from "./player-preview-context";

/**
 * Banner global yang muncul ketika sesi akun berakhir (`401`) agar pengguna dapat masuk kembali tanpa kehilangan konteks halaman.
 */
export function SessionExpiredBanner() {
  const { sessionExpired, dismissSessionExpired } = usePlayerPreview();

  if (!sessionExpired) {
    return null;
  }

  return (
    <div
      role="alert"
      data-testid="session-expired-banner"
      className="border-b border-danger/50 bg-danger-surface/80"
    >
      <SectionContainer
        as="div"
        spacing="sm"
        className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-danger"
            aria-hidden="true"
          />
          <p className="text-text">
            <strong className="font-bold">Sesi akun berakhir.</strong>{" "}
            Silakan masuk kembali agar perubahan progres, kode quest, XP, dan
            achievement tetap tersimpan ke akunmu.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <ButtonLink
            href="/login"
            variant="primary"
            size="sm"
            leftIcon={<LogIn className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Masuk Kembali
          </ButtonLink>
          <button
            type="button"
            onClick={dismissSessionExpired}
            aria-label="Tutup pemberitahuan sesi berakhir"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-muted hover:text-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </SectionContainer>
    </div>
  );
}
