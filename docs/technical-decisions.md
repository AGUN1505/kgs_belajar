# Keputusan Teknis dan Pertanyaan Terbuka (Technical Decisions)

- **Acuan utama:** [PRD_Platform_Pembelajaran_HTML_CSS.md](file:///D:/laragon/www/kgs/kgs_web/PRD_Platform_Pembelajaran_HTML_CSS.md) & [AI_Agent_Execution_Plan.md](file:///D:/laragon/www/kgs/kgs_web/AI_Agent_Execution_Plan.md)
- **Fase saat ini:** Fase 1 — Product Breakdown dan Technical Plan

---

## 1. Catatan Keputusan Teknis (Technical Decision Records)

### TD-01 — Struktur Folder Root-Based (`app/`, `components/`, `data/`, `lib/`, `types/`)
- **Konteks:** Repository `create-next-app` saat ini menempatkan `app/` dan `public/` langsung di root dengan alias TypeScript `@/*` → `./*`, tanpa folder `src/`.
- **Keputusan:** Mempertahankan struktur langsung di root (`app/`, `components/`, `data/`, `lib/`, `types/`, `docs/`) sesuai persetujuan Checkpoint 0.
- **Alasan:** Menghindari refactor folder tidak perlu, menjaga kompatibilitas konfigurasi `tsconfig.json` dan `next.config.ts` bawaan, serta memperjelas batas antara UI, konten, domain logic, dan tipe data.
- **Dampak:** Semua file baru wajib mengikuti pengelompokan direktori tersebut; tidak mencampur data mock atau evaluator quest di dalam `app/`.

### TD-02 — Kepatuhan Next.js 16.4.6 (`cacheComponents` & `partialPrefetching`)
- **Konteks:** `next.config.ts` mengaktifkan `cacheComponents: true` dan `partialPrefetching: true`. Pada mode ini Next.js membungkus rute di dalam React `<Activity>` dan mensyaratkan penanganan khusus untuk rute dinamis.
- **Keputusan:**
  1. Memakai **satu Root Layout** (`app/layout.tsx`) dan Route Group `app/(game)/layout.tsx` agar transisi antar halaman tidak memicu full reload.
  2. Seluruh segmen dinamis (`/worlds/[worldSlug]`, `/lessons/[lessonSlug]`, `/play/[questSlug]`) wajib mengekspor `generateStaticParams()` dari data kurikulum statis serta mengakses `params` melalui `await params` dengan tipe `PageProps<'...'>`.
  3. Tidak menggunakan export `runtime` (`edge`/`nodejs`) pada route segment mana pun karena tidak didukung saat `cacheComponents` aktif.
  4. Seluruh UI transien (dropdown, `HudMobileDrawer`, modal konfirmasi) wajib dibersihkan via cleanup `useLayoutEffect` atau handler `onNavigate` agar tidak tetap terbuka saat rute disimpan oleh `<Activity>`.
- **Alasan:** Mencegah error build Next.js 16 dan bug UI klasik saat navigasi maju/mundur.

### TD-03 — Strategi Design Tokens Tailwind v4 & Kepatuhan Kontras
- **Konteks:** Project menggunakan Tailwind CSS v4 (`@tailwindcss/turbopack` `4.3.3`) dengan gaya konfigurasi CSS-first di `app/globals.css`. PRD menetapkan warna utama termasuk Primary `#69D391` dan Gold `#F4C96B`.
- **Keputusan:** Mendefinisikan seluruh token di `:root` dan `@theme inline` dalam `app/globals.css`, serta menambahkan pasangan warna teks kontras gelap (`--color-primary-ink: #0B1F14` untuk tombol/badge `#69D391` dan `--color-gold-ink: #1F1605` untuk elemen `#F4C96B`).
- **Alasan:** Teks putih `#F9FAFB` di atas latar cerah `#69D391` atau `#F4C96B` tidak memenuhi kontras minimum WCAG AA; pasangan teks gelap menjaga estetika palet PRD tetap terbaca jelas oleh semua pengguna.

### TD-04 — Strategi Tipografi & Optimasi Font
- **Konteks:** PRD meminta modern sans-serif untuk isi/UI, pixel font hanya untuk label pendek/dekoratif, dan monospace untuk kode, dengan Bahasa Indonesia yang nyaman dibaca pemula.
- **Keputusan:** Menggunakan `next/font/google` dengan:
  - `Plus_Jakarta_Sans` (`--font-sans`) sebagai font utama UI dan bacaan.
  - `JetBrains_Mono` (`--font-mono`) sebagai font kode.
  - `Silkscreen` (`--font-pixel`, `weight: ["400", "700"]`) hanya sebagai class utilitas opsional untuk label HUD pendek/badge.
- **Alasan:** `next/font/google` men-self-host file font secara otomatis tanpa request eksternal browser saat runtime dan menjaga keterbacaan aksen pixel tanpa mengorbankan legibilitas materi belajar.

### TD-05 — Strategi Visual Hybrid Pixel Art × Modern UI
- **Konteks:** World map dan landing page membutuhkan nuansa game pixel art, namun PRD melarang gambar peta statis tunggal yang menampung seluruh area klik dan melarang UI pixel yang mengganggu keterbacaan.
- **Keputusan:** Memisahkan lapisan visual pixel art (disimpan sebagai aset SVG/PNG modular di `public/assets/pixel/` atau komponen `components/pixel/`) dari kontrol interaktif HTML (`<button>`, `<Link>`). Khusus World Map, jalur/peta menjadi latar visual, sedangkan tiap titik dunia adalah `<button>` independen disertai alternatif daftar/kartu vertikal untuk aksesibilitas dan layar kecil.
- **Alasan:** Memenuhi standar aksesibilitas keyboard, screen reader, serta responsivitas di ponsel tanpa menghilangkan nuansa game.

### TD-06 — Evaluasi Library Code Editor (Keputusan Final Fase 7)
- **Konteks:** PRD dan Execution Plan mengarahkan evaluasi antara Monaco Editor dan alternatif lebih ringan sebelum memasang paket editor. Pada **Fase 7**, keputusan resmi ditetapkan menggunakan paket modular **CodeMirror 6**.

| Kriteria Evaluasi | CodeMirror 6 (`@codemirror/*`) | Monaco Editor (`@monaco-editor/react`) | Textarea + Syntax Overlay Ringan |
| :--- | :--- | :--- | :--- |
| **Ukuran Bundle** | Ringan & modular (~80–150 KB terkompresi untuk HTML+CSS) | Berat (>2 MB aset & web worker) | Sangat ringan (<20 KB) |
| **Dukungan Mobile & Touch** | Baik (native selection, virtual keyboard, dan scroll mobile bekerja andal) | Kurang optimal di layar kecil / sentuh | Baik untuk dasar, namun kurang fitur editor kode |
| **Aksesibilitas** | Kuat (dukungan screen reader & keyboard navigasi baik; `Tab` dilepas agar tidak memerangkap fokus) | Cukup baik di desktop, kompleks di mobile | Baik jika semantic, tetapi minim bantuan penulisan kode |
| **Fitur untuk Pemula** | Line numbers, syntax highlighting HTML/CSS, auto-close tag, bracket matching | Sangat lengkap (cenderung berlebih untuk HTML/CSS pemula) | Tidak ada auto-close tag/highlight akurat tanpa logika rapuh |
| **Kompleksitas Integrasi Next.js** | Rendah–sedang, mudah di-lazy-load di klien via `next/dynamic(..., { ssr: false })` | Tinggi (butuh konfigurasi worker/CDN atau webpack/turbopack) | Sangat rendah |

- **Keputusan Final (Fase 7):** Menggunakan 8 paket resmi **CodeMirror 6** (`@codemirror/view`, `@codemirror/state`, `@codemirror/commands`, `@codemirror/language`, `@codemirror/autocomplete`, `@codemirror/lang-html`, `@codemirror/lang-css`, `@lezer/highlight`) tanpa wrapper pihak ketiga agar kompatibel penuh dengan React 19 + Next.js 16 dan bebas konflik PeerDependency.
- **Isolasi Bundle:** Editor dimuat secara lazy (`next/dynamic(() => import("./code-mirror-editor"), { ssr: false })`) hanya di `/play/[questSlug]` sehingga halaman publik `/`, `/dashboard`, `/worlds`, dan `/lessons/[lessonSlug]` tetap bebas dari bundle CodeMirror.

### TD-07 — Keamanan Coding Playground & Arsitektur Evaluator (Keputusan Final Fase 8)
- **Konteks:** PRD Bagian 11 mewajibkan isolasi eksekusi kode pengguna dan melarang pencocokan string mentah yang kaku apabila inspeksi DOM/computed style lebih akurat.
- **Keputusan Final (Fase 7–8):**
  1. **Isolasi Preview & Evaluasi (`lib/sandbox.ts` + `lib/evaluator/`):**
     - **Live Preview (`LivePreviewFrame`)** merender dokumen bersih ke `<iframe sandbox="" srcDoc={...} />` (tanpa izin eksekusi skrip sama sekali).
     - **Evaluator Tersembunyi (`evaluateQuestInSandbox`)** memakai iframe sementara terisolasi `<iframe sandbox="allow-scripts">` **tanpa** `allow-same-origin` (origin `null` terpisah), memuat skrip harness statis deterministik tanpa `eval()`, memvalidasi hasil `postMessage` secara ketat melalui `event.source === iframe.contentWindow` dan `runId` unik dengan batas waktu `3500ms`, lalu menghapus iframe pada blok `finally`.
  2. **Sanitasi Ketat & Batas Input (`sanitizeEvaluatorInputs`):** Membatasi panjang HTML dan CSS maksimal `20.000` karakter per editor, membersihkan `<script>` (berpasangan maupun tidak berpasangan), menghapus atribut event inline (`on*=`), skema `javascript:`, tag berbahaya tersemat (`<iframe>`, `<object>`, `<embed>`, `<meta http-equiv="refresh">`), serta penutup `</style>` pada CSS.
  3. **Arsitektur Evaluator (`lib/evaluator/`):** Terpisah total dari komponen React UI. Mendukung 11 rule deklaratif pada `QuestTestCase` (`dom`, `style`, dan `responsive` termasuk uji viewport `375px`), serta menyampaikan status `error` yang jelas disertai tombol coba lagi bila pemeriksaan tidak dapat dijalankan.

### TD-08 — Pemisahan Data Mock & State Integrasi Full-Stack (Diperbarui Fase 12)
- **Konteks:** Pada Fase 4–9 sebelum backend aktif, prototipe menggunakan data preset mock (`ACTIVE_PLAYER_MOCK` / `NEW_PLAYER_MOCK`) dan pengalih status UI lokal (`MockStateSwitcher`). Pada **Fase 12**, frontend terhubung penuh dengan API `/api/v1/*`.
- **Keputusan Final (Fase 12):**
  - Menghapus pengalih preset mock (`MockStateSwitcher`) dan preset `575 XP` dari alur produksi (`/dashboard`, `/worlds`, `/profile`, `/achievements`).
  - **Akun Terautentikasi (`mode: "authenticated"`):** Seluruh profil, XP, level, achievement, pembukaan dunia, riwayat transaksi, `latestDraft`, dan `passingSnapshot` dibaca serta disimpan secara otoritatif ke database server melalui `lib/api-client.ts` (`/api/v1/*`). Jika API gagal, UI menampilkan `ErrorState` + tombol **Coba Lagi** dan tidak pernah menampilkan data palsu.
  - **Mode Tamu (`mode: "guest"`):** Pengunjung tanpa login mulai bersih di `0 XP` (Level 1, HTML Village terbuka, CSS Workshop terkunci) dengan penyimpanan sementara di `localStorage` (`kgs_frontend_progress_v1` dan `kgs_guest_drafts_v1`). Saat mendaftar/masuk via `/register` atau `/login`, progres tamu digabungkan idempotent ke akun via `POST /api/v1/progress/merge-guest` lalu penyimpanan tamu lokal dibersihkan otomatis.
  - **Session Expiry (`401`):** Saat permintaan terautentikasi menerima HTTP `401`, konteks auth membersihkan state akun, menampilkan `SessionExpiredBanner` dengan tautan masuk kembali tanpa menghilangkan kode yang sedang dikerjakan di editor.

### TD-09 — Kebijakan Dependency & Verifikasi Bertahap
- **Fase 1:** 0 dependency baru, 0 perubahan `package.json`.
- **Fase 2:** Menambahkan `lucide-react` (ikon UI sesuai baseline PRD) dan script `"typecheck": "tsc --noEmit"` di `package.json`.
- **Fase 7:** Memasang paket modular `@codemirror/*` dan `@lezer/highlight` dengan `next/dynamic(..., { ssr: false })` khusus di rute `/play/[questSlug]`.
- **Fase 8:** Menambahkan `vitest` sebagai `devDependency` dan script `"test": "vitest run"` di `package.json` untuk memverifikasi sanitasi, rule evaluator, serta integritas test case seluruh quest awal secara otomatis.
- **Fase 9:** Memperluas unit test `tests/gamification-store.test.ts` (menguji idempotency XP, naik level, aturan pembukaan dunia & 6 achievement, serta sanitasi profil lokal) tanpa menambah dependency baru.
- **Fase 10:** Hanya menyusun dokumen arsitektur, ERD, kontrak API, security plan, dan backend implementation plan — belum menambah paket server ataupun membuat route API hingga Checkpoint 10 disetujui.
- **Fase 11:** Memasang `prisma@^6.19.3` (dev), `@prisma/client@^6.19.3`, `zod@^4`, dan `tsx` (dev); mengaktifkan migrasi SQLite (`prisma/schema.prisma`), seed idempotent, layanan otorisasi/gamifikasi server (`lib/server/*`), 16 Route Handlers `/api/v1/*`, serta integration test suite `tests/api/backend-api.test.ts`.
- **Fase 12:** 0 dependency eksternal baru; menambahkan `lib/api-client.ts`, rute autentikasi `/login` & `/register`, integrasi penuh seluruh UI belajar dengan `/api/v1/*`, penghapusan pengalih preset mock dari produksi, serta test unit `tests/api-client.test.ts` & verifikasi Playwright E2E full-stack.
- **Fase 13:** 0 dependency eksternal baru; menambahkan 11 endpoint RBAC `/api/v1/admin/*` (`requireAdmin`), validasi konten ketat & proteksi anti-rusak progres (`lib/server/admin-schemas.ts` + `lib/server/admin-service.ts`), panel `/admin` lengkap dengan preview Story Lesson & sandbox Coding Quest sebelum publish, serta sinkronisasi konten DB live ke halaman siswa.
- **Fase 14:** 0 dependency eksternal baru; menerapkan security headers (`next.config.ts`), hardening rate limiter (`pruneExpired` + batas `guestMerge`), perbaikan sanitasi CSS `</style` breakout iteratif (`lib/sandbox.ts`), perbaikan UI/UX & aksesibilitas (`BrandMark` HUD, default selector Admin CMS, `.skip-link` auth pages, label form Admin CMS), serta suite `tests/qa-security.test.ts` + verifikasi penuh QA/Security/A11Y ([qa-security-a11y-report.md](file:///D:/laragon/www/kgs/kgs_web/docs/qa-security-a11y-report.md)). Mempertahankan `prisma@^6.19.3` (hanya `devDependencies`, 0 advisory pada runtime `dependencies`).
- **Fase 15:** 0 dependency eksternal baru; menambahkan kesiapan operasional rilis (`GET /api/v1/health`, `lib/server/env.ts`, `app/error.tsx`, header HSTS kondisional HTTPS), skrip operator (`scripts/backup-sqlite.mjs`, `scripts/bootstrap-admin.ts`, `scripts/smoke-test.mjs`), pengujian `tests/deployment-readiness.test.ts`, serta dokumentasi setup lokal, environment variables, deployment & rollback plan, panduan admin, dan release notes `v0.1.0`.
- **Fase 16:** 0 perubahan dependency dan 0 bug blocker ditemukan; menuntaskan User Acceptance Test `12/12` skenario minimum (`desktop 1440×900` dan `mobile 375×812`) pada build produksi terisolasi (`NODE_ENV=production`) serta menerbitkan laporan penutupan MVP di [uat-signoff-report.md](file:///D:/laragon/www/kgs/kgs_web/docs/uat-signoff-report.md).

### TD-10 — Keputusan Stack Backend, Auth, Penyimpanan Kode & Admin Panel (Final Fase 10)
- **Keputusan Resmi Pemilik Produk:**
  1. **Stack & DB Pengembangan:** Next.js App Router API Route Handlers (`/api/v1/*`) + **Prisma ORM** + **SQLite lokal** (gratis, zero setup, portabel ke PostgreSQL).
  2. **Autentikasi & Tamu:** **Email + Password** dengan HTTP-only server-side session cookie (`scrypt` via `node:crypto`); pengunjung tamu boleh mencoba Lesson/Quest 1 lalu progres lokal (`localStorage`) digabung otomatis secara idempotent saat mendaftar/login.
  3. **Target Hosting & Simpan Kode:** Siap deploy **Vercel + PostgreSQL terkelola** (tanpa membuat layanan/biaya cloud otomatis pada Fase 10–11); menyimpan **kode HTML/CSS terakhir & snapshot lulus per quest** (`<= 20.000` karakter per tab).
  4. **Admin Panel:** Masuk dalam cakupan MVP pada **Fase 13** (CRUD dasar dengan role `ADMIN`, validasi `zod`, dan mode preview/publish aman).
- **Referensi Rancangan Lengkap:** Lihat [backend-architecture.md](file:///D:/laragon/www/kgs/kgs_web/docs/backend-architecture.md), [backend-erd.md](file:///D:/laragon/www/kgs/kgs_web/docs/backend-erd.md), [api-specification.md](file:///D:/laragon/www/kgs/kgs_web/docs/api-specification.md), [backend-security-plan.md](file:///D:/laragon/www/kgs/kgs_web/docs/backend-security-plan.md), dan [backend-implementation-plan.md](file:///D:/laragon/www/kgs/kgs_web/docs/backend-implementation-plan.md).

---

## 2. Asumsi Sementara & Status Pertanyaan Terbuka (PRD Bagian 19)

| No | Topik PRD Bagian 19 | Status & Keputusan Aktif | Batas / Tahap Tindak Lanjut |
| :---: | :--- | :--- | :--- |
| 1 | **Nama produk, logo, dan domain final** | `[ASUMSI — PERLU KONFIRMASI]` Placeholder netral lewat `data/brand.ts` tanpa domain final. | Sebelum Rilis / Fase 15 |
| 2 | **Rentang usia target pengguna** | `[DITERAPKAN]` Remaja hingga dewasa muda pemula; nada bahasa ramah & suportif. | Aktif sejak Fase 6 |
| 3 | **Bahasa MVP** | `[DITERAPKAN]` Bahasa Indonesia penuh pada MVP dengan struktur siap lokalisasi. | Aktif sejak Fase 3 |
| 4 | **Kewajiban login sebelum mencoba lesson pertama** | `[DIKONFIRMASI — FASE 10]` Tamu diizinkan mencoba Lesson/Quest 1 tanpa login, lalu progres `localStorage` digabung saat daftar/login (`merge-guest`). | Diimplementasikan pada Fase 11–12 |
| 5 | **Detail kurikulum, jumlah chapter & quest awal** | `[DITERAPKAN]` **2 dunia aktif** (`HTML Village` 5 chapter, `CSS Workshop` 5 chapter) + **3 dunia pratinjau**. | Di-seed ke DB pada Fase 11 |
| 6 | **Aturan XP, level, achievement, dan pembukaan dunia** | `[DITERAPKAN]` `+10 XP` lesson, `+50 XP` quest, 6 achievement terukur, 5 ambang level, `CSS Workshop` terbuka pasca-5 quest HTML Village, seluruh reward idempotent. | Otoritatif di server pada Fase 11 |
| 7 | **Stack backend, database, hosting, dan autentikasi** | `[DIKONFIRMASI — FASE 10]` Next.js API Route Handlers + Prisma + SQLite lokal (dev) → siap Vercel + PostgreSQL terkelola (deploy), Email + Password (HTTP-only session cookie). | Mulai kode di Fase 11 |
| 8 | **Apakah panel admin masuk MVP** | `[DIKONFIRMASI — FASE 10]` **Ya** — Admin Panel CRUD dasar (`role: ADMIN`, preview `DRAFT`/`PUBLISHED`) masuk cakupan MVP. | Diimplementasikan pada Fase 13 |
| 9 | **Kebijakan penyimpanan kode dan progres pengguna** | `[DIKONFIRMASI — FASE 10]` Menyimpan kode HTML/CSS terakhir (`isLatestDraft`) dan snapshot lulus (`isPassingSnapshot`) per quest maks `20.000` karakter per editor. | Diimplementasikan pada Fase 11–12 |

---

## 3. Batas Tegas Antarfase

Mengikuti ketentuan `PRD_Platform_Pembelajaran_HTML_CSS.md` dan `AI_Agent_Execution_Plan.md`:
- **Fase 1–10:** Tidak ada Route Handler API (`app/api/*`), database file, ORM runtime, atau layanan berbayar yang dipasang.
- **Fase 11 (`Backend, Database, Authentication`):** Baru dimulai setelah pemilik produk menyetujui dokumen rancangan pada **Checkpoint 10**.
