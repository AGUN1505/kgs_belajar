import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthFormCard } from "@/components/auth/auth-form-card";
import { BrandMark } from "@/components/hud";
import { LoadingState, SectionContainer } from "@/components/ui";
import { SITE_BRAND } from "@/data/brand";

export const metadata: Metadata = {
  title: `Daftar Akun | ${SITE_BRAND.name}`,
  description:
    "Buat akun belajar HTML & CSS gratis dan gabungkan progres Mode Tamu secara otomatis.",
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      <header className="border-b border-border bg-bg/92 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandMark href="/" compact />
          <Link
            href="/"
            className="text-xs font-semibold text-secondary hover:underline sm:text-sm"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </header>

      <main id="main-content" className="flex flex-1 items-center py-10">
        <SectionContainer spacing="sm">
          <Suspense fallback={<LoadingState variant="panel" label="Memuat form pendaftaran..." />}>
            <AuthFormCard mode="register" />
          </Suspense>
        </SectionContainer>
      </main>
    </div>
  );
}
