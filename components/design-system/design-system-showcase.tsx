"use client";

import { useState } from "react";
import {
  Award,
  Code2,
  Compass,
  LayoutGrid,
  Map as MapIcon,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
} from "lucide-react";
import {
  BrandMark,
  HudBar,
  HudMobileDrawer,
  HudNavLink,
  HudStatPill,
  type HudMobileDrawerItem,
} from "@/components/hud";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Dialog,
  EmptyState,
  ErrorState,
  LoadingState,
  ProgressBar,
  SectionContainer,
  StatusBadge,
  Tabs,
} from "@/components/ui";

interface ColorSwatch {
  token: string;
  hex: string;
  usage: string;
  swatchClass: string;
}

const CORE_SWATCHES: ColorSwatch[] = [
  { token: "--color-bg", hex: "#111827", usage: "Latar utama aplikasi", swatchClass: "bg-bg" },
  { token: "--color-surface", hex: "#1F2937", usage: "Panel, kartu, HUD", swatchClass: "bg-surface" },
  { token: "--color-surface-elevated", hex: "#283449", usage: "Panel bertingkat, dialog", swatchClass: "bg-surface-elevated" },
  { token: "--color-primary", hex: "#69D391", usage: "Aksi utama & progres", swatchClass: "bg-primary" },
  { token: "--color-secondary", hex: "#78BCEB", usage: "Aksen sekunder & fokus", swatchClass: "bg-secondary" },
  { token: "--color-gold", hex: "#F4C96B", usage: "XP, level & reward", swatchClass: "bg-gold" },
  { token: "--color-purple", hex: "#A78BFA", usage: "Aksen quest & cerita", swatchClass: "bg-purple" },
  { token: "--color-text", hex: "#F9FAFB", usage: "Teks utama", swatchClass: "bg-text" },
  { token: "--color-muted", hex: "#A1AAB8", usage: "Teks sekunder", swatchClass: "bg-muted" },
];

const DEMO_NAV_ITEMS: HudMobileDrawerItem[] = [
  {
    id: "ds",
    href: "/design-system",
    label: "Design System",
    icon: <LayoutGrid className="h-4 w-4" />,
    isActive: true,
  },
  {
    id: "worlds",
    href: "#dunia-preview",
    label: "World Map",
    icon: <MapIcon className="h-4 w-4" />,
    disabled: true,
    disabledNote: "Fase 5",
  },
  {
    id: "achievements",
    href: "#achievement-preview",
    label: "Achievements",
    icon: <Trophy className="h-4 w-4" />,
    disabled: true,
    disabledNote: "Fase 9",
  },
];

/**
 * Halaman pratinjau internal untuk memverifikasi fondasi Design System pada Checkpoint 2.
 */
export function DesignSystemShowcase() {
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [showErrorDemo, setShowErrorDemo] = useState(true);
  const [activeCodeTab, setActiveCodeTab] = useState("html");

  function handleTriggerLoading() {
    setIsLoadingDemo(true);
    window.setTimeout(() => {
      setIsLoadingDemo(false);
    }, 1200);
  }

  return (
    <div className="min-h-screen bg-bg text-text">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      {/* Pratinjau HUD Navigation */}
      <HudBar
        brand={<BrandMark href="/design-system" compact />}
        nav={DEMO_NAV_ITEMS.map((item) => (
          <HudNavLink
            key={item.id}
            href={item.href}
            label={item.label}
            icon={item.icon}
            isActive={item.isActive}
            disabled={item.disabled}
            disabledNote={item.disabledNote}
          />
        ))}
        actions={
          <div className="flex items-center gap-2">
            <HudStatPill
              label="LVL"
              value="2"
              tone="purple"
              icon={<User className="h-3.5 w-3.5" />}
            />
            <HudStatPill
              label="XP"
              value="180"
              tone="gold"
              icon={<Sparkles className="h-3.5 w-3.5" />}
            />
          </div>
        }
        mobileTrigger={
          <HudMobileDrawer
            items={DEMO_NAV_ITEMS}
            footer={
              <div className="flex flex-wrap gap-2">
                <HudStatPill label="LVL" value="2" tone="purple" />
                <HudStatPill label="XP" value="180" tone="gold" />
              </div>
            }
          />
        }
      />

      <main id="main-content">
        <SectionContainer spacing="md" className="space-y-12">
          {/* Header Ringkas */}
          <div className="flex flex-col gap-4 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="purple" pixel>
                  FASE 2 • FONDASI UI
                </Badge>
                <Badge variant="secondary">Hybrid Pixel Art × Modern UI</Badge>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
                Design System &amp; Primitif Komponen
              </h1>
              <p className="max-w-2xl text-base text-muted">
                Fondasi token warna, tipografi, kontras, reduced motion, dan komponen dasar sebelum pembangunan Landing Page dan halaman belajar.
              </p>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsDialogOpen(true)}
              leftIcon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
            >
              Uji Dialog Aksesibel
            </Button>
          </div>

          {/* 1. Token Warna */}
          <section aria-labelledby="colors-heading" className="space-y-5">
            <div>
              <h2 id="colors-heading" className="text-xl font-bold text-text">
                1. Palet Warna PRD &amp; Token Semantik
              </h2>
              <p className="mt-1 text-sm text-muted">
                Tombol berlatar Primary (#69D391) dan badge Gold (#F4C96B) dipasangkan dengan ink gelap agar tetap memenuhi kontras baca.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CORE_SWATCHES.map((item) => (
                <Card key={item.token} padding="sm" className="flex items-center gap-4">
                  <div
                    className={`h-14 w-14 shrink-0 rounded-xl border border-border-strong ${item.swatchClass}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs text-secondary">{item.token}</p>
                    <p className="font-mono text-sm font-bold text-text">{item.hex}</p>
                    <p className="text-xs text-muted">{item.usage}</p>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* 2. Tipografi */}
          <section aria-labelledby="typography-heading" className="space-y-5">
            <div>
              <h2 id="typography-heading" className="text-xl font-bold text-text">
                2. Tipografi
              </h2>
              <p className="mt-1 text-sm text-muted">
                Sans-serif modern untuk materi, pixel font khusus label/tag pendek, dan monospace untuk cuplikan kode.
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <Card>
                <Badge variant="secondary">Plus Jakarta Sans</Badge>
                <p className="mt-4 text-xl font-bold text-text">
                  Belajar HTML &amp; CSS dari nol terasa seperti petualangan.
                </p>
                <p className="mt-2 text-base text-muted">
                  Teks materi memakai minimal 16px agar nyaman dibaca oleh pemula di desktop maupun ponsel.
                </p>
              </Card>

              <Card>
                <Badge variant="gold" pixel>
                  SILKSCREEN • PIXEL
                </Badge>
                <p className="mt-4 font-pixel text-base tracking-wide text-gold">
                  LVL 02 • +50 XP • QUEST CLEAR
                </p>
                <p className="mt-2 text-sm text-muted">
                  Hanya dipakai untuk label HUD pendek atau badge reward agar keterbacaan paragraf tetap tinggi.
                </p>
              </Card>

              <Card>
                <Badge variant="purple">JetBrains Mono</Badge>
                <pre className="mt-4 overflow-x-auto rounded-xl border border-border bg-bg p-3 font-mono text-xs text-primary">
                  <code>{`<h1 class="judul">\n  Halo Dunia!\n</h1>`}</code>
                </pre>
              </Card>
            </div>
          </section>

          {/* 3. Button & States */}
          <section aria-labelledby="buttons-heading" className="space-y-5">
            <div>
              <h2 id="buttons-heading" className="text-xl font-bold text-text">
                3. Button &amp; Interactive States
              </h2>
              <p className="mt-1 text-sm text-muted">
                Mendukung varian primary, secondary, ghost, danger, disabled, dan loading. Gunakan Tab untuk menguji focus ring.
              </p>
            </div>

            <Card className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="primary"
                  leftIcon={<Play className="h-4 w-4" aria-hidden="true" />}
                >
                  Mulai Petualangan
                </Button>
                <Button
                  variant="secondary"
                  leftIcon={<Compass className="h-4 w-4" aria-hidden="true" />}
                >
                  Jelajahi Dunia
                </Button>
                <Button variant="ghost">Lewati Dialog</Button>
                <Button
                  variant="danger"
                  leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                >
                  Reset Kode
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
                <Button size="sm" variant="secondary">
                  Ukuran SM
                </Button>
                <Button size="md" variant="secondary">
                  Ukuran MD
                </Button>
                <Button size="lg" variant="secondary">
                  Ukuran LG
                </Button>
                <Button disabled>State Disabled</Button>
                <Button
                  variant="primary"
                  isLoading={isLoadingDemo}
                  loadingText="Memeriksa Quest..."
                  onClick={handleTriggerLoading}
                >
                  Uji State Loading
                </Button>
              </div>
            </Card>
          </section>

          {/* 4. Badge, Status & Progress */}
          <section aria-labelledby="status-heading" className="space-y-5">
            <div>
              <h2 id="status-heading" className="text-xl font-bold text-text">
                4. Status Badge &amp; Progress Bar
              </h2>
              <p className="mt-1 text-sm text-muted">
                Setiap status memiliki kombinasi warna + ikon + teks agar tetap jelas bagi seluruh pengguna.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <Card className="space-y-4">
                <CardTitle>Status Pembelajaran</CardTitle>
                <div className="flex flex-wrap gap-2.5">
                  <StatusBadge status="completed" />
                  <StatusBadge status="available" />
                  <StatusBadge status="in_progress" />
                  <StatusBadge status="locked" />
                  <StatusBadge status="passed" />
                  <StatusBadge status="failed" />
                  <StatusBadge status="coming_soon" />
                </div>
                <div className="flex flex-wrap gap-2.5 border-t border-border pt-4">
                  <Badge variant="gold" pixel icon={<Award className="h-3.5 w-3.5" />}>
                    +50 XP
                  </Badge>
                  <Badge variant="purple" pixel>
                    CHAPTER 01
                  </Badge>
                </div>
              </Card>

              <Card className="space-y-5">
                <CardTitle>Progress Bar (ARIA)</CardTitle>
                <ProgressBar
                  variant="xp"
                  value={180}
                  max={350}
                  label="XP Menuju Level 3"
                  valueText="180 / 350 XP"
                  pixelValue
                />
                <ProgressBar
                  variant="world"
                  value={5}
                  max={5}
                  label="HTML Village"
                  showPercentage
                />
                <ProgressBar
                  variant="secondary"
                  value={2}
                  max={5}
                  label="CSS Workshop"
                  valueText="2 / 5 Chapter"
                />
              </Card>
            </div>
          </section>

          {/* 5. Card Variants & Tabs */}
          <section aria-labelledby="cards-tabs-heading" className="space-y-5">
            <div>
              <h2 id="cards-tabs-heading" className="text-xl font-bold text-text">
                5. Card Variants &amp; Accessible Tabs
              </h2>
              <p className="mt-1 text-sm text-muted">
                Tabs mendukung navigasi tombol panah kiri/kanan keyboard serta Home/End.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <Card variant="default">
                <CardHeader>
                  <StatusBadge status="completed" />
                  <CardTitle className="mt-2">Card Default</CardTitle>
                  <CardDescription>
                    Permukaan `#1F2937` untuk kartu informasi dan ringkasan materi.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card variant="elevated">
                <CardHeader>
                  <StatusBadge status="available" />
                  <CardTitle className="mt-2">Card Elevated</CardTitle>
                  <CardDescription>
                    Permukaan `#283449` untuk panel aktif yang butuh penekanan visual.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card variant="pixel-framed">
                <CardHeader>
                  <StatusBadge status="in_progress" />
                  <CardTitle className="mt-2">Card Pixel-Framed</CardTitle>
                  <CardDescription>
                    Aksen bingkai piksel halus untuk kartu dunia atau quest.
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <span className="font-pixel text-[11px] text-gold">+50 XP</span>
                  <Button size="sm" variant="primary">
                    Buka
                  </Button>
                </CardFooter>
              </Card>
            </div>

            <Card variant="elevated">
              <Tabs
                ariaLabel="Pratinjau Tab Kode HTML dan CSS"
                value={activeCodeTab}
                onValueChange={setActiveCodeTab}
                items={[
                  {
                    id: "html",
                    label: "index.html",
                    icon: <Code2 className="h-4 w-4" />,
                    content: (
                      <pre className="overflow-x-auto rounded-xl border border-border bg-bg p-4 font-mono text-xs text-secondary">
                        <code>{`<main class="kartu">\n  <h1>Halo, HTML Village!</h1>\n  <p>Ini adalah paragraf pertamaku.</p>\n</main>`}</code>
                      </pre>
                    ),
                  },
                  {
                    id: "css",
                    label: "style.css",
                    badge: "CSS",
                    content: (
                      <pre className="overflow-x-auto rounded-xl border border-border bg-bg p-4 font-mono text-xs text-primary">
                        <code>{`.kartu {\n  padding: 16px;\n  color: #F9FAFB;\n  background-color: #1F2937;\n}`}</code>
                      </pre>
                    ),
                  },
                  {
                    id: "locked-tab",
                    label: "Preview Lanjutan",
                    disabled: true,
                    content: <p>Konten terkunci</p>,
                  },
                ]}
              />
            </Card>
          </section>

          {/* 6. Empty, Loading, dan Error States */}
          <section aria-labelledby="states-heading" className="space-y-5">
            <div>
              <h2 id="states-heading" className="text-xl font-bold text-text">
                6. Empty, Loading, dan Error State
              </h2>
              <p className="mt-1 text-sm text-muted">
                Menjamin setiap layar memiliki keadaan awal kosong, pemuatan, dan pemulihan kesalahan yang jelas.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <EmptyState
                title="Belum ada quest yang diselesaikan"
                description="Mulai dari HTML Village untuk mempelajari tag dasar dan meraih XP pertamamu."
                action={
                  <Button size="sm" variant="primary">
                    Mulai Lesson Pertama
                  </Button>
                }
              />

              <LoadingState variant="list" count={2} label="Memuat daftar quest..." />
            </div>

            {showErrorDemo ? (
              <ErrorState
                message="Pratinjau gagal dimuat sementara. Tekan Coba Lagi untuk memuat ulang panel."
                onRetry={() => setShowErrorDemo(false)}
              />
            ) : (
              <Card className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-primary">
                  Pemulihan berhasil dijalankan! Error state dapat ditampilkan kembali kapan saja.
                </p>
                <Button size="sm" variant="secondary" onClick={() => setShowErrorDemo(true)}>
                  Tampilkan Error Demo Lagi
                </Button>
              </Card>
            )}
          </section>
        </SectionContainer>
      </main>

      <Dialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        title="Contoh Dialog Aksesibel"
        description="Tekan Esc atau tombol tutup di bawah. Fokus keyboard tetap berada di dalam dialog sampai ditutup."
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" onClick={() => setIsDialogOpen(false)}>
              Mengerti
            </Button>
          </>
        }
      >
        <Card variant="default" padding="sm">
          <CardContent className="mt-0 space-y-2 text-sm text-muted">
            <p>
              Dialog ini juga memiliki cleanup otomatis via <code className="font-mono text-secondary">useLayoutEffect</code> agar aman saat rute di-cache oleh Next.js <code className="font-mono text-secondary">&lt;Activity&gt;</code>.
            </p>
          </CardContent>
        </Card>
      </Dialog>
    </div>
  );
}
