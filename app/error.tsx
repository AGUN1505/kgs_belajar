"use client";

import { useEffect } from "react";
import { Home, LayoutDashboard, RotateCcw } from "lucide-react";
import { Badge, Button, ButtonLink, Card, SectionContainer } from "@/components/ui";

interface GlobalErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Error boundary root ramah pengguna yang tidak pernah menampilkan stack trace mentah.
 */
export default function GlobalErrorPage({
  error,
  reset,
}: GlobalErrorBoundaryProps) {
  useEffect(() => {
    console.error("app_error_boundary", {
      name: error.name,
      digest: error.digest ?? null,
    });
  }, [error]);

  return (
    <section
      aria-labelledby="error-boundary-heading"
      className="flex flex-1 items-center justify-center bg-bg text-text"
    >
      <SectionContainer maxWidth="narrow" spacing="lg">
        <Card variant="pixel-framed" padding="lg" className="text-center">
          <div className="flex justify-center">
            <Badge variant="danger" pixel>
              GANGGUAN SISTEM
            </Badge>
          </div>
          <h1
            id="error-boundary-heading"
            className="mt-4 text-2xl font-extrabold tracking-tight text-text sm:text-3xl"
          >
            Terjadi Gangguan Sementara
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            Halaman mengalami kendala tak terduga saat memuat data. Silakan coba muat ulang tampilan ini atau kembali ke Dashboard Pemain.
          </p>
          {error.digest && (
            <p className="mt-3 font-mono text-xs text-muted">
              Kode referensi: {error.digest}
            </p>
          )}

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              type="button"
              variant="primary"
              onClick={reset}
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            >
              Coba Lagi
            </Button>
            <ButtonLink
              href="/dashboard"
              variant="secondary"
              leftIcon={<LayoutDashboard className="h-4 w-4" aria-hidden="true" />}
            >
              Ke Dashboard Pemain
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
