import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import {
  GameHudBar,
  GameHudBarFallback,
  SessionExpiredBanner,
} from "@/components/hud";
import { SectionContainer } from "@/components/ui";

/**
 * Shell bersama area permainan `(game)/*` dengan Game HUD dan notifikasi sesi persisten.
 */
export default function GameLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      <Suspense fallback={<GameHudBarFallback />}>
        <GameHudBar />
      </Suspense>

      <SessionExpiredBanner />

      <main id="main-content" className="flex flex-1 flex-col">
        {children}
      </main>

      <footer className="border-t border-border bg-bg/95">
        <SectionContainer
          as="div"
          spacing="sm"
          className="flex flex-col gap-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between"
        >
          <p>
            Progres akun terdaftar tersimpan permanen di database server (XP, level, achievement, &amp; kode quest). Mode tamu tersimpan sementara di browser lokal hingga kamu masuk atau mendaftar.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="text-secondary hover:underline">
              Kembali ke Beranda
            </Link>
            <Link href="/login" className="text-secondary hover:underline">
              Masuk / Daftar
            </Link>
            <Link href="/design-system" className="text-secondary hover:underline">
              Design System
            </Link>
          </div>
        </SectionContainer>
      </footer>
    </div>
  );
}
