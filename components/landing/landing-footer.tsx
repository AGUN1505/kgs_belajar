import Link from "next/link";
import { BrandMark } from "@/components/hud";
import { Badge, SectionContainer } from "@/components/ui";
import { LANDING_NAV_ITEMS } from "@/data/landing";

/**
 * Footer netral Landing Page tanpa klaim merek, domain, atau tautan mati.
 */
export function LandingFooter() {
  return (
    <footer className="border-t border-border bg-bg">
      <SectionContainer as="div" spacing="md">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <BrandMark href="/" showPlaceholderBadge />
            <p className="max-w-md text-sm text-muted">
              Platform pembelajaran HTML dan CSS untuk pemula dengan cerita, tantangan coding langsung, dan progres permainan.
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="primary">Gratis — Materi Inti Terbuka</Badge>
              <Badge variant="neutral">Identitas Produk Sementara</Badge>
            </div>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h2 className="text-sm font-bold text-text">Bagian Halaman</h2>
            <ul className="space-y-2 text-sm text-muted">
              {LANDING_NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="transition-colors hover:text-primary"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 md:col-span-4">
            <h2 className="text-sm font-bold text-text">Rute &amp; Tahap Pengembangan</h2>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link
                  href="/dashboard"
                  className="text-secondary transition-colors hover:underline"
                >
                  Dashboard Pemain (Fase 4)
                </Link>
              </li>
              <li>
                <Link
                  href="/worlds"
                  className="text-secondary transition-colors hover:underline"
                >
                  World Map Interaktif (Fase 5)
                </Link>
              </li>
              <li>
                <Link
                  href="/design-system"
                  className="text-secondary transition-colors hover:underline"
                >
                  Design System &amp; Primitif UI (Fase 2)
                </Link>
              </li>
              <li>
                <Link
                  href="/play/quest-html-struktur-dokumen"
                  className="text-secondary transition-colors hover:underline"
                >
                  Coding Playground &amp; Evaluator (Fase 8)
                </Link>
              </li>
              <li>
                <Link
                  href="/achievements"
                  className="text-secondary transition-colors hover:underline"
                >
                  Achievements &amp; Gamifikasi (Fase 9)
                </Link>
              </li>
              <li>
                <Link
                  href="/profile"
                  className="text-secondary transition-colors hover:underline"
                >
                  Profil &amp; Riwayat Belajar
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-secondary transition-colors hover:underline"
                >
                  Masuk / Daftar Akun
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            Nama produk, logo, dan domain final belum ditetapkan dan menggunakan placeholder netral.
          </p>
          <p>Status MVP: Integrasi Full-Stack Aktif (Database Server + Mode Tamu)</p>
        </div>
      </SectionContainer>
    </footer>
  );
}
