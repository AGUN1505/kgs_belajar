"use client";

import { useEffect } from "react";
import { Home } from "lucide-react";
import { ButtonLink, ErrorState, SectionContainer } from "@/components/ui";

/**
 * Error boundary area permainan dengan pesan ramah pemula tanpa membocorkan detail stack trace.
 */
export default function GameErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Kesalahan pada area permainan:", error);
  }, [error]);

  return (
    <SectionContainer spacing="lg" maxWidth="narrow" className="space-y-6">
      <ErrorState
        title="Terjadi kendala pada area belajar"
        message="Muat ulang bagian ini atau kembali ke halaman utama untuk melanjutkan petualangan HTML & CSS."
        onRetry={() => retry()}
      />

      <div className="flex flex-wrap gap-3">
        <ButtonLink
          href="/dashboard"
          variant="secondary"
          size="sm"
        >
          Buka Dashboard
        </ButtonLink>
        <ButtonLink
          href="/"
          variant="ghost"
          size="sm"
          leftIcon={<Home className="h-4 w-4" aria-hidden="true" />}
        >
          Kembali ke Beranda
        </ButtonLink>
      </div>
    </SectionContainer>
  );
}
