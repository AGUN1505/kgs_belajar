import { Compass, Home, LayoutDashboard } from "lucide-react";
import { Badge, ButtonLink, Card, SectionContainer } from "@/components/ui";

/**
 * Halaman 404 ramah pemula sesuai tema gelap Design System.
 */
export default function NotFoundPage() {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="flex flex-1 items-center justify-center bg-bg text-text"
    >
      <SectionContainer maxWidth="narrow" spacing="lg">
        <Card variant="pixel-framed" padding="lg" className="text-center">
          <div className="flex justify-center">
            <Badge variant="purple" pixel>
              404 • RUTE TIDAK DITEMUKAN
            </Badge>
          </div>
          <h1
            id="not-found-heading"
            className="mt-4 text-2xl font-extrabold tracking-tight text-text sm:text-3xl"
          >
            Halaman Petualangan Tidak Ditemukan
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            Sepertinya alamat yang kamu tuju belum tersedia atau salah ketik. Kembali ke Dashboard Pemain atau jelajahi daftar dunia untuk melanjutkan belajar.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink
              href="/dashboard"
              variant="primary"
              leftIcon={<LayoutDashboard className="h-4 w-4" aria-hidden="true" />}
            >
              Ke Dashboard Pemain
            </ButtonLink>
            <ButtonLink
              href="/worlds"
              variant="secondary"
              leftIcon={<Compass className="h-4 w-4" aria-hidden="true" />}
            >
              Lihat Daftar Dunia
            </ButtonLink>
            <ButtonLink
              href="/"
              variant="ghost"
              leftIcon={<Home className="h-4 w-4" aria-hidden="true" />}
            >
              Beranda
            </ButtonLink>
          </div>
        </Card>
      </SectionContainer>
    </section>
  );
}
