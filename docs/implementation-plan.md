# Rencana Implementasi Produk (Implementation Plan)

- **Acuan utama:** [PRD_Platform_Pembelajaran_HTML_CSS.md](file:///D:/laragon/www/kgs/kgs_web/PRD_Platform_Pembelajaran_HTML_CSS.md) & [AI_Agent_Execution_Plan.md](file:///D:/laragon/www/kgs/kgs_web/AI_Agent_Execution_Plan.md)
- **Fase saat ini:** Fase 1 — Product Breakdown dan Technical Plan
- **Status backend:** **Belum dimulai** (tidak ada backend, API route, database, atau autentikasi hingga Checkpoint 9 dan Fase 10 disetujui)
- **Identitas produk sementara:** Gunakan placeholder netral `[Platform Belajar HTML & CSS]` / `BRAND_CONFIG` sampai nama, logo, dan domain final ditetapkan oleh pemilik produk.

---

## 1. Ringkasan & Prinsip Produk

Platform ini adalah web learning platform gratis untuk pemula yang ingin belajar HTML dan CSS dari nol dengan pendekatan *hybrid gamified learning* (narasi cerita + praktik langsung + progres permainan) dan gaya visual **Hybrid Pixel Art × Modern Interface**.

### Prinsip Pengalaman Produk (dari PRD Bagian 5)
1. **Beginner first:** Istilah teknis dijelaskan dalam Bahasa Indonesia yang sederhana dan terstruktur.
2. **Learn by doing:** Setiap konsep penting segera diikuti contoh visual dan latihan kode.
3. **Story with purpose:** Cerita dan dialog karakter memberi konteks pembelajaran, tidak menghalangi akses ke materi inti (tersedia opsi lewati/baca ulang).
4. **Feedback is guidance:** Kesalahan kode disertai petunjuk perbaikan per kriteria yang dapat ditindaklanjuti tanpa langsung membocorkan seluruh jawaban.
5. **Progress is visible:** Pemain selalu tahu posisi dunia/chapter, XP, level, achievement, dan langkah berikutnya melalui Game HUD.
6. **Accessible and responsive:** Seluruh antarmuka berfungsi penuh pada desktop, tablet, dan ponsel, dapat dinavigasi dengan keyboard, memiliki fokus jelas, menghormati `prefers-reduced-motion`, dan tidak membedakan status hanya lewat warna.
7. **Free core experience:** Fitur inti belajar tidak dikunci oleh pembayaran.

### Pemetaan Prioritas MVP

| Prioritas | Cakupan | Fase Terkait | Status |
| :--- | :--- | :--- | :--- |
| **P0** | Design system & layout responsif, Landing page publik, Dashboard pemain (mock), World Map interaktif (mock), Story Lesson & materi awal, Coding Playground HTML/CSS dengan live preview terisolasi, Evaluasi quest prototype & Quest Result | Fase 2 – Fase 8 | Direncanakan untuk eksekusi bertahap frontend |
| **P0/P1 (Frontend Prototype)** | Gamification frontend (kalkulasi XP, level, achievement, riwayat penyelesaian lokal/mock, profil pemain) | Fase 9 | Direncanakan setelah Fase 8 disetujui |
| **P1 (Backend & Integrasi)** | Registrasi/login/sesi aman, database & migrasi, API progres/reward idempotent, integrasi frontend-backend | Fase 10 – Fase 12 | **Ditunda** hingga approval gate Fase 10 |
| **Opsional MVP** | Panel pengelolaan konten minimum (Admin/CMS) | Fase 13 | Memerlukan konfirmasi scope pemilik produk |
| **Rilis & Validasi** | QA, security, accessibility, deployment, UAT & penutupan | Fase 14 – Fase 16 | Menunggu fase sebelumnya |

### Di Luar Ruang Lingkup MVP (Out of Scope — PRD Bagian 6.2)
- Kursus berbayar, subscription, atau marketplace.
- Kelas live / video conference.
- Forum sosial, chat antarpengguna, atau feed komunitas.
- Sertifikat resmi eksternal.
- AI tutor atau generative AI wajib.
- Bahasa pemrograman selain HTML dan CSS.
- Aplikasi native Android/iOS.
- Kompetisi real-time atau leaderboard global kompleks.

---

## 2. Pemecahan Alur Pengguna (User Flows)

### Alur 1 — Pengunjung Baru Menuju Latihan Pertama (P0)
```text
Landing Page (/)
  ├── CTA "Mulai Petualangan" ──▶ Dashboard Pemain (/dashboard) atau World Map (/worlds)
  └── Pilih Dunia Awal (HTML Village) ──▶ Detail Dunia (/worlds/html-village)
        └── Pilih Chapter/Lesson 1 ──▶ Story Lesson (/lessons/html-struktur-dokumen)
              └── "Lanjut ke Quest" ──▶ Coding Playground (/play/quest-html-struktur-dokumen)
                    └── Edit HTML/CSS ──▶ Run Preview ──▶ Check Quest
                          └── Quest Result Panel (Passed / Retry / Lanjut ke Lesson Berikutnya)
```
- `[ASUMSI — PERLU KONFIRMASI]` Pada prototype frontend (Fase 3–9), pengunjung dapat langsung mencoba alur belajar dari Landing Page menuju Dashboard/World Map/Lesson 1 tanpa keharusan login terlebih dahulu. Keputusan kewajiban login sebelum lesson pertama akan dikonfirmasi ulang sebelum Fase 10/11.

### Alur 2 — Pemain Melanjutkan Petualangan dari Dashboard (P0)
```text
Dashboard Pemain (/dashboard)
  ├── Lihat Profil, Level, XP Bar, Progres Dunia, Achievement Terbaru
  ├── Klik "Lanjutkan Pelajaran Terakhir" ──▶ Langsung ke lesson/quest terakhir yang sedang berjalan
  └── atau klik Quest Aktif / Rekomendasi Berikutnya ──▶ /lessons/[lessonSlug] atau /play/[questSlug]
```

### Alur 3 — Eksplorasi World Map & Aturan Pembukaan Dunia (P0)
```text
World Map (/worlds)
  ├── Desktop: Klik hotspot dunia di peta interaktif (elemen <button> independen)
  ├── Mobile / Keyboard / Screen Reader: Pilih kartu/daftar dunia aksesibel di panel daftar
  └── Panel Detail Dunia menampilkan:
        ├── Status Completed ──▶ Ringkasan progres & tombol "Buka Dunia / Ulangi" ──▶ /worlds/[worldSlug]
        ├── Status Available ──▶ Daftar chapter & tombol "Jelajahi Dunia" ──▶ /worlds/[worldSlug]
        └── Status Locked    ──▶ Pesan syarat pembukaan eksplisit (mis. "Selesaikan semua chapter di HTML Village") + aksi dinonaktifkan secara jujur
```

### Alur 4 — Siklus Story Lesson (P0)
```text
Story Lesson (/lessons/[lessonSlug])
  ├── 1. Story Intro (latar cerita chapter)
  ├── 2. Character Dialogue (percakapan pemandu; tersedia tombol "Lewati Dialog" & "Baca Ulang")
  ├── 3. Learning Objectives (poin tujuan terukur)
  ├── 4. Explanation (penjelasan konsep ramah pemula)
  ├── 5. Code Example + Visual Result (cuplikan HTML/CSS + pratinjau hasil aman)
  ├── 6. Quick Practice (latihan singkat pemahaman konsep)
  └── 7. Navigasi Bawah: Lesson Sebelumnya | "Lanjut ke Quest" (/play/[questSlug]) | Lesson Berikutnya
```

### Alur 5 — Siklus Coding Playground, Evaluasi, & Quest Result (P0)
```text
Coding Playground (/play/[questSlug])
  ├── Desktop (Split View): [Panel Instruksi & Kriteria] | [Editor HTML & CSS terpisah] | [Live Preview iframe sandbox]
  ├── Mobile (Tab/Drawer): Tab "Instruksi" | Tab "HTML" | Tab "CSS" | Tab "Preview & Hasil"
  ├── Aksi Kontrol:
  │     ├── "Jalankan" (Run) ──▶ Merender kode ke iframe sandbox terisolasi
  │     ├── "Reset"          ──▶ Mengembalikan starter code quest (dengan konfirmasi jika kode sudah diubah)
  │     └── "Periksa Quest"  ──▶ Menjalankan evaluator sisi client (DOM inspection + computed style + viewport check)
  └── Feedback & Quest Result Panel:
        ├── Daftar kriteria: Status Passed / Failed + Hint yang dapat ditindaklanjuti
        ├── Jika belum lulus ──▶ Tombol "Perbaiki Kode" / "Coba Lagi"
        └── Jika lulus       ──▶ Tampilan perolehan XP (idempotent), badge status selesai, tombol "Lanjut ke Lesson Berikutnya" / "Kembali ke Dunia"
```

### Alur 6 — Tinjau Achievements & Profile (P0/P1 Prototype)
```text
Game HUD ──▶ Achievements (/achievements)
               └── Filter/daftar Achievement "Sudah Diraih" & "Belum Diraih" + kriteria eksplisit tiap badge

Game HUD ──▶ Profile (/profile)
               ├── Ringkasan Level, Total XP, Progres per Dunia
               ├── Riwayat Penyelesaian Lesson & Quest (dari state lokal/mock)
               └── Edit Profil Aman Lokal (nama tampilan & pilihan avatar pixel; tanpa data pribadi sensitif)
```

### Alur 7 — Alur Responsif & Aksesibilitas (Lintas Semua Halaman)
- **Navigasi Mobile:** Drawer pada Game HUD maupun Landing Nav dapat dibuka/ditutup lewat keyboard (`Enter`/`Space`/`Esc`), fokus terkelola, dan **otomatis tertutup saat perpindahan rute** (kompatibel dengan `<Activity>` Next.js 16).
- **Keyboard & Fokus:** Semua tombol, tautan, hotspot peta, tab playground, dan dialog mendukung urutan Tab logis dan indikator `:focus-visible`.
- **Reduced Motion:** Animasi transisi, efek pixel, dan auto-scroll dinonaktifkan/disederhanakan ketika preferensi sistem `prefers-reduced-motion: reduce` aktif.
- **Kontras & Non-color cues:** Setiap status (`completed`, `available`, `locked`, `passed`, `failed`) wajib menampilkan ikon + label teks selain warna.

---

## 3. Struktur Folder Project (Root-Based)

Struktur tetap di root repository mengikuti konfigurasi `create-next-app` saat ini (`tsconfig.json` memetakan `@/*` ke `./*`) dan disetujui pada Checkpoint 0:

```text
kgs_web/
├── app/
│   ├── layout.tsx                      # Root Layout tunggal (fonts, lang="id", metadata netral, theme base)
│   ├── globals.css                     # Tailwind CSS v4 (@import "tailwindcss", @theme inline, tokens, reduced motion)
│   ├── not-found.tsx                   # Halaman 404 dengan navigasi kembali ke / dan /worlds
│   ├── page.tsx                        # Landing Page publik (/)
│   └── (game)/                         # Route Group area permainan (berbagi Game HUD tanpa reload penuh)
│       ├── layout.tsx                  # Shell Game HUD (GameHudBar + wrapper konten utama)
│       ├── loading.tsx                 # Fallback loading UI saat transisi route/Suspense
│       ├── error.tsx                   # Error boundary terlokalisasi area game
│       ├── dashboard/
│       │   └── page.tsx                # Dashboard Pemain (/dashboard)
│       ├── worlds/
│       │   ├── page.tsx                # World Map (/worlds)
│       │   └── [worldSlug]/
│       │       └── page.tsx            # Detail Dunia & Daftar Chapter (/worlds/[worldSlug])
│       ├── lessons/
│       │   └── [lessonSlug]/
│       │       └── page.tsx            # Story Lesson (/lessons/[lessonSlug])
│       ├── play/
│       │   └── [questSlug]/
│       │       └── page.tsx            # Coding Playground & Quest Result (/play/[questSlug])
│       ├── achievements/
│       │   └── page.tsx                # Halaman Achievements (/achievements)
│       └── profile/
│           └── page.tsx                # Halaman Profil & Riwayat (/profile)
├── components/
│   ├── ui/                             # Primitif Design System (Button, Card, Badge, ProgressBar, Dialog, Tabs, Empty/Loading/ErrorState)
│   ├── hud/                            # PublicHudNav, GameHudBar, HudPlayerStats, HudMobileDrawer
│   ├── pixel/                          # Komponen & ornamen pixel art terpisah (PixelAvatar, PixelWorldArtwork, dll.)
│   ├── landing/                        # Section Landing Page (HeroAdventure, LearningFeatures, ExploreWorlds, HowToPlay, PlaygroundPreview, FinalCta, LandingFooter)
│   ├── dashboard/                      # Komponen Dashboard Pemain
│   ├── world-map/                      # InteractiveWorldMap, WorldHotspot, WorldDetailPanel, WorldAccessibleList
│   ├── lesson/                         # Komponen Story Lesson
│   ├── playground/                     # PlaygroundShell, CodeEditorPanel, LivePreviewFrame, FeedbackPanel, QuestResultPanel
│   └── profile/                        # Komponen Achievement & Profile
├── data/
│   ├── brand.ts                        # Konfigurasi placeholder brand netral (mudah diganti saat nama final diputuskan)
│   ├── gamification-config.ts          # Aturan XP, tabel level, syarat unlock dunia (terisolasi & terdokumentasi)
│   ├── worlds.ts                       # Data 5 dunia belajar + koordinat hotspot + aturan unlock
│   ├── lessons/
│   │   ├── html-village.ts             # 5 lesson awal HTML Village
│   │   ├── css-workshop.ts             # 5 lesson awal CSS Workshop
│   │   └── index.ts                    # Agregasi & lookup lesson
│   ├── quests/
│   │   ├── html-village.ts             # Quest & test case HTML Village
│   │   ├── css-workshop.ts             # Quest & test case CSS Workshop
│   │   └── index.ts                    # Agregasi & lookup quest
│   ├── achievements.ts                 # Daftar achievement & kriteria terukur
│   └── mock-player.ts                  # Preset ACTIVE_PLAYER_MOCK & NEW_PLAYER_MOCK (tanpa data pribadi nyata)
├── lib/
│   ├── cn.ts                           # Utility penggabung class CSS ringan
│   ├── curriculum.ts                   # Selector/adapter akses world, chapter, lesson, dan quest (siap diganti API)
│   ├── gamification.ts                 # Kalkulasi level, XP, cek unlock dunia, dan idempotency reward
│   ├── progress-store.ts               # State prototype frontend (Fase 9: local state/localStorage adapter terpisah)
│   ├── sandbox.ts                      # Pembangun dokumen HTML+CSS terisolasi untuk iframe sandbox
│   └── evaluator/                      # Engine evaluasi quest sisi client (terpisah dari komponen UI)
├── types/
│   ├── curriculum.ts                   # Interface World, Chapter, Lesson, Quest, QuestTestCase
│   ├── gamification.ts                 # Interface Achievement, XPConfig, LevelInfo, UnlockRule
│   └── player.ts                       # Interface PlayerProfile, LessonProgress, QuestSubmission, CompletionRecord
├── public/
│   └── assets/
│       └── pixel/                      # Aset pixel art SVG/PNG teroptimasi
└── docs/                               # Dokumen perencanaan Fase 1 & keputusan teknis
```

---

## 4. Strategi Design Tokens (Tailwind CSS v4 CSS-First)

Konfigurasi tema memakai pendekatan CSS-first Tailwind v4 (`@import "tailwindcss";` + `:root` + `@theme inline`) pada `app/globals.css`.

### 4.1 Palet Warna Inti (Wajib sesuai PRD Bagian 13 & Execution Plan Fase 2)

| Token CSS | Nilai Hex | Peran Utama | Catatan Kontras & Penggunaan |
| :--- | :--- | :--- | :--- |
| `--color-bg` | `#111827` | Latar belakang utama halaman | Latar gelap utama aplikasi & landing |
| `--color-surface` | `#1F2937` | Panel, kartu, HUD bar | Permukaan kartu utama dengan border halus |
| `--color-surface-elevated` | `#283449` | Panel bertingkat, dialog, popover, hover card | Membedakan lapisan interaktif di atas `#1F2937` |
| `--color-primary` | `#69D391` | Aksi utama (CTA), indikator progres aktif, status lulus | Kontras tinggi terhadap `#111827` |
| `--color-secondary` | `#78BCEB` | Aksen sekunder, tautan, focus ring, informasi | Aksen interaktif sekunder & outline fokus |
| `--color-gold` | `#F4C96B` | XP, reward, level badge, achievement | Khusus elemen gamifikasi & hadiah |
| `--color-purple` | `#A78BFA` | Aksen khusus, tag quest/cerita, badge spesial | Penanda narasi/konteks permainan |
| `--color-text` | `#F9FAFB` | Teks utama, judul, isi materi | Kontras tinggi di atas `#111827` & `#1F2937` |
| `--color-muted` | `#A1AAB8` | Teks sekunder, sublabel, metadata | Pastikan rasio kontras ≥ 4.5:1 di atas `#111827` & `#1F2937` |

### 4.2 Token Semantik Pendukung (Kontras & State)
- `--color-primary-ink: #0B1F14` — Warna teks gelap wajib di atas background tombol Primary `#69D391` (mencegah kontras rendah jika memakai teks putih).
- `--color-secondary-ink: #091A29` — Warna teks gelap untuk tombol/badge solid berlatar `#78BCEB`.
- `--color-gold-ink: #1F1605` — Warna teks gelap di atas badge XP berlatar `#F4C96B`.
- `--color-border: #374151` — Border default kartu & panel.
- `--color-border-strong: #4B5563` — Border elemen interaktif & input kode.
- `--color-danger: #F87171` — Pesan error & kriteria quest gagal (dipasangkan dengan surface gelap `#3B1A1E` untuk badge error).
- `--color-warning: #FBBF24` — Peringatan & status percobaan ulang.
- `--color-focus-ring: #78BCEB` — Outline `:focus-visible` (`2px solid`, `outline-offset: 2px`).

### 4.3 Tipografi (`next/font/google`)
- **UI & Isi Materi (`--font-sans`):** `Plus Jakarta Sans` — sans-serif modern dengan keterbacaan optimal untuk Bahasa Indonesia; ukuran teks isi minimum `16px` (`1rem`), `line-height: 1.6`.
- **Aksen Pixel (`--font-pixel`):** `Silkscreen` (`weight: ["400", "700"]`) — **hanya** untuk label HUD pendek, tag `LVL`, angka XP, atau badge kecil; **dilarang** untuk paragraf, instruksi quest panjang, atau kontrol form.
- **Kode (`--font-mono`):** `JetBrains Mono` — untuk blok contoh kode, editor HTML/CSS, dan nama tag/properti inline (`<h1>`, `padding`).

### 4.4 Aturan Reduced Motion
- Sediakan rule global `@media (prefers-reduced-motion: reduce)` pada `app/globals.css` yang menonaktifkan animasi dekoratif pixel dan memangkas transisi agar pengguna sensitif gerak tetap nyaman.

---

## 5. Strategi Data Mock Awal & Pemisahan dari UI

Untuk menjaga fase frontend (Fase 3–9) sepenuhnya bersih dari backend/database sekaligus siap diintegrasikan pada Fase 12:

1. **Pemisahan Lapisan:**
   - Komponen UI di `components/` dan halaman di `app/` **tidak boleh** melakukan hardcode array materi, profil dummy, atau kalkulasi XP di dalam JSX.
   - Data statis kurikulum dan preset mock berada di `data/`.
   - Akses data dibungkus oleh fungsi selector/adapter di `lib/curriculum.ts` dan `lib/progress-store.ts`. Saat backend API siap di Fase 12, hanya implementasi fungsi adapter/data fetching di `lib/` yang diganti.
2. **Dua Preset Data Mock Verifikasi UX (Tanpa Data Pribadi Nyata):**
   - **`ACTIVE_PLAYER_MOCK` (default preview dashboard & world map):**
     - `displayName`: `"Petualang Kode"` (nama fiktif netral), `level`: `2`, `totalXp`: `180`.
     - `HTML Village`: status `completed` (5/5 lesson & quest selesai).
     - `CSS Workshop`: status `available` (progres 2/5; lesson/quest ke-3 aktif sebagai `"Lanjutkan Pelajaran Terakhir"`).
     - `Layout Kingdom`, `Responsive City`, `Creator's Realm`: status `locked` dengan alasan pembukaan yang jelas (`[ASUMSI — PERLU KONFIRMASI]` — mis. terbuka setelah menyelesaikan dunia sebelumnya atau status "Segera Hadir pada Kurikulum Lanjutan").
   - **`NEW_PLAYER_MOCK` (untuk menguji empty state):**
     - `displayName`: `"Pemula Baru"`, `level`: `1`, `totalXp`: `0`.
     - `HTML Village`: status `available` (0/5). Semua dunia lain `locked`.
     - `recentAchievements`: `[]`, `completionHistory`: `[]` — memicu tampilan **empty state** jujur pada Dashboard, Achievements, dan Profile.
3. **Cakupan Materi Awal (Sesuai PRD Bagian 7 & Execution Plan Fase 6):**
   - **Dunia 1 — HTML Village (5 Lesson + 5 Quest):**
     1. Struktur Dokumen HTML (`<!DOCTYPE html>`, `<html>`, `<head>`, `<body>`)
     2. Heading & Paragraph (`<h1>`–`<h6>`, `<p>`)
     3. Link & Image (`<a>`, `<img>`, atribut `href`, `src`, `alt`)
     4. List (`<ul>`, `<ol>`, `<li>`)
     5. Semantic HTML Dasar (`<header>`, `<main>`, `<section>`, `<footer>`)
   - **Dunia 2 — CSS Workshop (5 Lesson + 5 Quest):**
     1. Cara Menghubungkan CSS (hubungan tab/file CSS ke HTML)
     2. Selector Dasar (element, class, id)
     3. Color & Typography (`color`, `background-color`, `font-size`, `line-height`)
     4. Box Model (`content`, `padding`, `border`, `margin`)
     5. Margin & Padding dalam Tata Letak Kartu
   - **Dunia 3–5 (`Layout Kingdom`, `Responsive City`, `Creator's Realm`):**
     - Terdaftar di metadata World Map & Landing Page sebagai dunia lanjutan (`locked` / pratinjau kurikulum) dengan syarat pembukaan eksplisit agar struktur perjalanan 5 dunia dari PRD utuh tanpa memalsukan materi yang belum dibuat.

---

## 6. Rencana Bertahap Frontend (Fase 2 s.d. Fase 9)

| Fase | Fokus Utama | Deliverable Inti | Checkpoint / Gate |
| :--- | :--- | :--- | :--- |
| **Fase 2** | Design System & Fondasi UI | Pasang `lucide-react`, tambah script `typecheck`, token warna/font di `app/globals.css` & `app/layout.tsx`, primitif `components/ui/*` + semua state | Checkpoint 2: Review visual fondasi UI |
| **Fase 3** | Landing Page | `app/page.tsx` dengan 8 bagian PRD, `PublicHudNav` + mobile drawer, aset pixel placeholder, verifikasi multi-viewport | **Checkpoint 3 — Approval Gate** (Wajib disetujui sebelum Dashboard) |
| **Fase 4** | Dashboard Pemain (Mock) | `app/(game)/layout.tsx`, `GameHudBar`, `app/(game)/dashboard/page.tsx`, preset aktif + empty/loading state | Checkpoint 4: Review Dashboard |
| **Fase 5** | World Map | `app/(game)/worlds/page.tsx`, hotspot peta independen + panel detail + daftar alternatif aksesibel, `/worlds/[worldSlug]` | Checkpoint 5: Review World Map |
| **Fase 6** | Story Lesson & Konten Awal | Template `app/(game)/lessons/[lessonSlug]/page.tsx` + data 10 lesson awal (`HTML Village` & `CSS Workshop`) | Checkpoint 6: Review pola lesson & materi |
| **Fase 7** | Coding Playground HTML/CSS | Evaluasi final editor (rekomendasi CodeMirror 6 lazy-loaded), split view desktop + tab mobile, `iframe sandbox` | **Checkpoint 7 — Approval Gate** (Wajib disetujui sebelum evaluator kompleks) |
| **Fase 8** | Quest Evaluation Prototype | `lib/evaluator/*`, test case quest HTML Village & CSS Workshop, `FeedbackPanel` & `QuestResultPanel` | Checkpoint 8: Review kesulitan & kualitas hint |
| **Fase 9** | Gamification & Frontend State | Aturan XP/level/achievement terpusat, idempotency sesi/lokal, `/achievements` & `/profile`, dokumentasi batas penyimpanan lokal | **Checkpoint 9 — Frontend MVP Review (Approval Gate eksplisit sebelum Fase 10 Backend)** |

---

## 7. Kriteria Penerimaan (Acceptance Criteria) per Halaman Frontend

### 7.1 Landing Page (`/`) — FR-01, FR-09
- Seluruh 8 bagian utama PRD tampil konsisten: Game HUD Nav, Hero Adventure, Learning Features, Explore Worlds, How to Play (Explore/Learn/Practice/Create), Coding Playground Preview, Final CTA, dan Footer.
- Menggunakan placeholder brand netral; tidak ada klaim merek final.
- Anchor navigation (`#fitur`, `#dunia`, `#cara-bermain`, `#playground`) menggulir halus (menghormati `prefers-reduced-motion`).
- Mobile navigation drawer terbuka/tertutup dengan mouse dan keyboard, serta menutup saat link diklik.
- Setiap CTA mengarah ke route yang sudah aktif pada fase bersangkutan atau ditandai jujur sebagai belum aktif jika route tujuan belum dibangun.
- Tidak ada horizontal overflow di desktop (`>=1280px`), tablet (`768px`), dan mobile (`375px`).

### 7.2 Dashboard Pemain (`/dashboard`) — FR-03, FR-09
- Game HUD menampilkan profil dummy, level, XP bar, dan navigasi utama aktif.
- Menampilkan progres tiap dunia, daftar quest aktif, achievement terbaru, dan rekomendasi langkah berikutnya.
- Tombol "Lanjutkan Pelajaran Terakhir" menavigasi ke route lesson/quest yang valid sesuai state pemain.
- Tersedia **empty state** yang jelas untuk kondisi pemain baru (0 XP, belum ada quest/achievement) dan **loading state** skeleton yang tidak menggeser layout.

### 7.3 World Map (`/worlds` & `/worlds/[worldSlug]`) — FR-04, FR-09
- Peta dunia menampilkan 5 titik dunia sebagai kontrol interaktif independen (`<button>`), bukan bagian dari satu gambar statis tanpa elemen terpisah.
- Status `completed`, `available`, dan `locked` dapat dibedakan melalui **ikon + teks status + gaya visual**, tidak hanya warna.
- Memilih dunia menampilkan panel detail; dunia `locked` menampilkan syarat pembukaan secara eksplisit dan tidak dapat dibuka secara ilegal.
- Tersedia tampilan daftar/kartu alternatif yang setara fungsinya untuk layar kecil dan pengguna keyboard/screen reader (tidak bergantung pada hover).

### 7.4 Story Lesson (`/lessons/[lessonSlug]`) — FR-05, FR-09
- Menampilkan berurutan: Story intro, dialog karakter (dengan opsi "Lewati Dialog" / "Baca Ulang"), tujuan pembelajaran, penjelasan konsep, contoh kode + hasil visual, latihan singkat, dan navigasi ke quest/lesson lain.
- Materi tetap dapat dibaca penuh meskipun `prefers-reduced-motion` aktif (tidak terkunci animasi typewriter).
- Contoh kode HTML dan CSS valid serta relevan dengan tujuan pembelajaran.
- Navigasi lesson sebelumnya/berikutnya dan tombol "Lanjut ke Quest" berfungsi konsisten.

### 7.5 Coding Playground & Quest Result (`/play/[questSlug]`) — FR-06, FR-07, FR-09
- Desktop menampilkan split view: panel instruksi, editor HTML & editor CSS terpisah, serta live preview.
- Mobile menampilkan tab/drawer aksesibel untuk berpindah antara instruksi, HTML, CSS, dan preview tanpa overflow horizontal.
- Live preview berjalan di dalam `iframe` dengan atribut `sandbox` terbatas dan tidak menyuntikkan kode pengguna ke DOM utama maupun menjalankan `eval` di konteks aplikasi.
- Tombol **Run** memperbarui preview, **Reset** mengembalikan starter code quest, dan **Check** menjalankan evaluasi terpisah dari UI.
- Feedback menampilkan hasil per kriteria (`passed`/`failed`) beserta petunjuk perbaikan (`hint`) yang membantu pemula tanpa langsung membocorkan solusi penuh.
- Quest Result menampilkan ringkasan kriteria lolos/gagal, XP yang diperoleh (jika lulus), serta aksi "Coba Lagi" atau "Lanjut".

### 7.6 Achievements (`/achievements`) & Profile (`/profile`) — FR-08, FR-09
- Halaman Achievements menampilkan badge yang sudah diraih dan belum diraih lengkap dengan syarat/kriteria terukurnya.
- Halaman Profile menampilkan XP, level, progres per dunia, riwayat penyelesaian lesson/quest dari state lokal, serta form edit nama tampilan/avatar yang aman tanpa meminta data pribadi sensitif.
- Penyelesaian ulang quest yang sudah berstatus `completed` tidak menggandakan perolehan XP.
- Tersedia catatan transparan di UI bahwa pada tahap prototype frontend progres tersimpan secara lokal di browser sebelum backend aktif.

---

## 8. Catatan Penundaan Fase Backend & Pengelolaan Konten

- **FR-02 (Registrasi, login, sesi — Fase 10–12):** Tidak diimplementasikan pada fase frontend awal; alur auth dan route `/login`, `/register` baru dirancang setelah Checkpoint 9 disetujui.
- **FR-10 (Admin / Content Management — Fase 13):** Ditandai perlu konfirmasi scope dari pemilik produk setelah MVP inti berjalan.
