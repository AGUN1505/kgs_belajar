# Platform Pembelajaran HTML & CSS Interaktif (`kgs_web`)

Platform belajar HTML dan CSS berbasis petualangan gamifikasi berbahasa Indonesia untuk pemula. Pengguna mempelajari teori singkat lewat **Story Lesson**, menulis HTML dan CSS di **Coding Playground** (CodeMirror 6 + Live Preview terisolasi), menjalani pemeriksaan DOM & CSS otomatis secara real-time, serta mengumpulkan XP, Level, dan Achievement.

---

## Fitur Utama

- **5 Dunia Kurikulum & World Map Interaktif:** `HTML Village` (5 chapter aktif), `CSS Workshop` (5 chapter aktif), plus 3 dunia lanjutan pratinjau.
- **Story Lesson & Latihan Singkat:** Penjelasan terstruktur, dialog pemandu (`Aria` & `Bima`), contoh kode berpratinjau, dan kuis kilat.
- **Coding Playground & Evaluator Otomatis:** Editor HTML & CSS terpisah (lazy-loaded), Live Preview aman (`<iframe sandbox="">`), serta 11 aturan evaluasi DOM, computed CSS, dan responsivitas viewport `375px` pada iframe terisolasi.
- **Gamifikasi & Mode Tamu:** Sistem XP idempotent (`+10 XP` lesson, `+50 XP` quest), 5 level, 6 achievement, mode tamu bersih di `localStorage`, dan penggabungan progres otomatis saat daftar/login (`POST /api/v1/progress/merge-guest`).
- **Admin CMS (`/admin`):** Panel RBAC (`ADMIN`) untuk mengelola Dunia, Chapter, Story Lesson (dengan preview), Coding Quest (dengan sandbox evaluator sebelum publish), serta proteksi integritas progres siswa (`409 CONFLICT`).

---

## Tech Stack

- **Framework:** Next.js `16.4.6` (`cacheComponents` & `partialPrefetching` aktif), React `19.3.0`, TypeScript `5`
- **Styling & Ikon:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), `lucide-react`
- **Editor Kode:** CodeMirror 6 (`@codemirror/*`)
- **Backend & ORM:** Next.js Route Handlers (`/api/v1/*`), Prisma `6.19.3`, SQLite lokal (dev) / siap PostgreSQL terkelola (produksi), Zod `4.6.7`
- **Testing:** Vitest `4.1.12`

---

## Prasyarat

- **Node.js** versi `20` LTS atau lebih baru
- **npm** (`>= 10`)

---

## Panduan Setup Lokal

1. **Salin konfigurasi environment:**

   ```bash
   cp .env.example .env
   ```

   Pastikan isi `.env` minimal memiliki `DATABASE_URL`, `AUTH_SECRET` acak minimal 32 karakter, dan `APP_ORIGIN="http://localhost:3000"`. Daftar lengkap variabel tersedia di [docs/environment-variables.md](file:///D:/laragon/www/kgs/kgs_web/docs/environment-variables.md).

2. **Pasang dependensi:**

   ```bash
   npm install
   ```

3. **Generate Prisma Client, jalankan migrasi database, dan tanam seed kurikulum:**

   ```bash
   npm run db:generate
   npm run db:deploy
   npm run db:seed
   ```

4. **Jalankan server development:**

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000) di browser.

### Akun Demo Development (`NODE_ENV !== "production"`)

Saat menjalankan `npm run db:seed` di lingkungan development/non-production, dua akun demo otomatis dibuat untuk pengujian lokal:

| Role | Email | Password |
| :--- | :--- | :--- |
| `LEARNER` | `demo-learner@example.invalid` | `DemoBelajar123!` |
| `ADMIN` | `demo-admin@example.invalid` | `DemoBelajar123!` |

> **Catatan Keamanan:** Saat `NODE_ENV="production"`, `prisma/seed.ts` otomatis **melewati** pembuatan akun demo dan hanya menanam kurikulum publik. Gunakan `npm run db:bootstrap-admin` untuk membuat akun Admin produksi dengan password aman.

---

## Daftar Skrip npm

| Skrip | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server development Next.js |
| `npm run build` | Membangun bundle produksi (`next build`) |
| `npm run start` | Menjalankan server produksi (`next start`) |
| `npm run lint` | Memeriksa aturan ESLint |
| `npm run typecheck` | Memeriksa tipe TypeScript (`tsc --noEmit`) |
| `npm test` | Menjalankan seluruh unit & integration test Vitest (`tests/*.test.ts`) |
| `npm run db:generate` | Menghasilkan `@prisma/client` |
| `npm run db:migrate` | Membuat/menerapkan migrasi development (`prisma migrate dev`) |
| `npm run db:deploy` | Menerapkan migrasi tertunda secara aman (`prisma migrate deploy`) |
| `npm run db:seed` | Menanam kurikulum awal ke database aktif |
| `npm run db:backup` | Mencadangkan file database SQLite lokal ke `prisma/backups/` |
| `npm run db:bootstrap-admin` | Membuat/mempromosikan akun `ADMIN` lewat env `BOOTSTRAP_ADMIN_*` |
| `npm run smoke` | Menjalankan smoke test HTTP terhadap `SMOKE_BASE_URL` (default `http://127.0.0.1:3060`) |

---

## Struktur Direktori Inti

- `app/` — Halaman App Router, Route Group `app/(game)/`, error boundaries (`error.tsx`, `not-found.tsx`), dan API Route Handlers `app/api/v1/*`
- `components/` — Komponen UI Design System, HUD, World Map, Story Lesson, Coding Playground, Gamifikasi, dan Admin CMS
- `data/` — Kurikulum statis awal, konfigurasi brand netral, XP, level, dan achievement
- `lib/` — Logic domain, evaluator sandbox (`lib/evaluator/`), API client, serta layanan backend (`lib/server/`)
- `prisma/` — Skema Prisma, migrasi SQL, dan seed kurikulum
- `scripts/` — Utilitas operasional (`backup-sqlite.mjs`, `bootstrap-admin.ts`, `smoke-test.mjs`)
- `tests/` — Suite pengujian Vitest (unit, API integration, admin RBAC, QA/security, deployment readiness)
- `docs/` — Dokumentasi arsitektur, keamanan, deployment, dan panduan konten

---

## Dokumentasi Lanjutan

- [Laporan Hasil Akhir MVP v0.1.0](file:///D:/laragon/www/kgs/kgs_web/docs/final-mvp-report-v0.1.0.md)
- [Laporan User Acceptance Test & Penutupan MVP](file:///D:/laragon/www/kgs/kgs_web/docs/uat-signoff-report.md)
- [Panduan Deployment, Backup, Monitoring & Rollback](file:///D:/laragon/www/kgs/kgs_web/docs/deployment-guide.md)
- [Referensi Environment Variables](file:///D:/laragon/www/kgs/kgs_web/docs/environment-variables.md)
- [Panduan Admin & Penulis Konten Kurikulum](file:///D:/laragon/www/kgs/kgs_web/docs/admin-content-guide.md)
- [Release Notes v0.1.0](file:///D:/laragon/www/kgs/kgs_web/docs/release-notes-v0.1.0.md)
- [Laporan QA, Security, & Accessibility](file:///D:/laragon/www/kgs/kgs_web/docs/qa-security-a11y-report.md)
- [Keputusan Teknis (TD-01 s.d. TD-10)](file:///D:/laragon/www/kgs/kgs_web/docs/technical-decisions.md)
