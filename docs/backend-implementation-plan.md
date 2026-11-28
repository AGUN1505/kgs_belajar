# Rencana Implementasi Bertahap Backend, Integrasi, & Admin (Fase 11–13)

Dokumen ini menjadi peta eksekusi terurut setelah **Checkpoint 10 — Backend Discovery** mendapat persetujuan pemilik produk.

---

## 1. Fase 11 — Backend, Database, dan Authentication (Checkpoint 11)

**Prasyarat:** Checkpoint 10 disetujui eksplisit. Belum ada integrasi mengganti UI frontend pada fase ini kecuali penambahan layanan backend & endpoint teruji.

1. **Setup Paket & Prisma + SQLite Lokal:**
   - Pasang `prisma` (`devDependency`), `@prisma/client`, dan `zod`.
   - Buat `prisma/schema.prisma` (provider `sqlite`, seluruh 13 tabel sesuai [backend-erd.md](file:///D:/laragon/www/kgs/kgs_web/docs/backend-erd.md)), file `.env.example`, serta pastikan `.env*` & `prisma/dev.db*` masuk `.gitignore`.
   - Jalankan migrasi awal (`npx prisma migrate dev --name init`) dan tulis seed idempotent `prisma/seed.ts` (memuat 5 dunia, 10 lesson, 10 quest + seluruh `QuestTestCase`, 6 achievement, tanpa PII).
2. **Modul Server Terisolasi (`lib/server/`):**
   - `prisma.ts`: singleton PrismaClient aman untuk hot-reload Next.js.
   - `auth.ts`: `scrypt` password hashing/verifikasi (`timingSafeEqual`), manajemen cookie HTTP-only sesi (`Session` token hash SHA-256), `requireSession()`, `requireAdmin()`, `getOptionalSession()`.
   - `security.ts`: validasi CSRF Origin/Host, batas ukuran payload, error wrapper konsisten, structured JSON logger dengan redaksi rahasia, dan rate limiter per endpoint.
   - `gamification-service.ts`: transaksi idempotent untuk `completeLesson`, `completeQuestAndSubmit`, `mergeGuestProgress`, serta perhitungan ulang XP/level/achievement otoritatif.
3. **Implementasi Route Handlers (`/api/v1/*`):**
   - Auth (`/api/v1/auth/{register,login,logout,me}`)
   - Profile & Progress (`/api/v1/{profile,progress/summary,progress/history,progress/merge-guest}`)
   - Curriculum & Gameplay (`/api/v1/{worlds,worlds/[worldSlug],lessons/[lessonSlug],lessons/[lessonSlug]/complete,quests/[questSlug],quests/[questSlug]/draft,quests/[questSlug]/submit,achievements}`)
4. **Verifikasi Checkpoint 11:**
   - Suite unit & integration test di Vitest (`tests/api/*.test.ts`) melawan database SQLite pengujian terisolasi (clean migration + seed check):
     - Unauthorized request (`401`), akses akun user lain/IDOR (`403`/`404` / terisolasi), `role !== ADMIN` ditolak, rate limit & CSRF check.
     - Reward & XP idempotent saat lesson/quest disubmit berulang atau paralel.
     - Draft & passing snapshot tersimpan dan terbaca akurat.

---

## 2. Fase 12 — Integrasi Frontend dan Backend (Checkpoint 12)

**Prasyarat:** Checkpoint 11 disetujui.

1. **Typed API Client (`lib/api-client.ts`):**
   - Wrapper `fetch` aman (`credentials: "same-origin"`, parser envelope `ok/error`, deteksi `401` session expiry otomatis).
2. **Alur Auth UI & Guest-to-Auth Merge:**
   - Halaman `/login` dan `/register` ramah pemula (bahasa Indonesia, validasi inline, aksesibilitas fokus/ARIA) + menu auth/logout di HUD.
   - Saat user tamu mendaftar/login dan memiliki progres lokal di `kgs_frontend_progress_v1`, dialog/proses otomatis menawarkan/menjalankan merge ke `POST /api/v1/progress/merge-guest` lalu membersihkan data mock/tamu.
3. **Penggantian Data Mock dengan Data API Persisten:**
   - `PlayerPreviewProvider` digantikan/ditingkatkan menjadi adapter yang membaca sesi server (`/api/v1/progress/summary` untuk user login; fallback tamu lokal hanya untuk pengunjung yang belum login — tanpa mengklaim tersimpan permanen di server!).
   - Halaman Dashboard, World Map, Story Lesson, Coding Playground (`draft` auto-save ter-debounce + `submit`), Achievements, dan Profile membaca & menulis langsung ke API backend dengan loading skeleton, error state, retry button, serta penanganan session expiry (tidak pernah menyamarkan error API sebagai data palsu).
4. **Verifikasi Checkpoint 12:**
   - Playwright E2E end-to-end: tamu coba Lesson 1 → daftar akun → merge otomatis → selesaikan Quest 1 → refresh & login ulang di browser baru → progres, kode terakhir, XP, & achievement tetap ada. Cek bundle klien bersih dari secret.

---

## 3. Fase 13 — Admin dan Content Management (Checkpoint 13)

**Prasyarat:** Checkpoint 12 disetujui. Masuk cakupan MVP sesuai konfirmasi pemilik produk.

1. **Otorisasi & Shell Admin Terproteksi (`/admin/*`):**
   - Route group `/admin` memeriksa sesi `role === "ADMIN"` di server/layout; pengguna non-admin diarahkan aman / ditolak akses.
   - Navigasi CRUD untuk World, Chapter, Lesson, Quest, & `QuestTestCase`.
2. **Validasi Konten, Preview Sandbox, & Safe Publishing:**
   - Form CRUD memakai skema `zod` yang sama dengan backend API (`<= 20.000` karakter starter code, validasi 11 rule `QuestTestCase`).
   - Mode **Preview sebelum Publish** memanfaatkan `LivePreviewFrame` + evaluator sandbox langsung dari form editor admin sehingga admin bisa mengetes starter code vs solusi sebelum mengubah status dari `DRAFT` ke `PUBLISHED`.
   - Perlindungan progres siswa (`onDelete: Restrict`, arsip aman ke `DRAFT`).
3. **Verifikasi Checkpoint 13:**
   - Non-admin ditolak (`403`/redirect), admin membuat/preview/publish chapter/quest baru, lalu learner langsung melihat & menyelesaikan quest baru tersebut tanpa error.

---

## 4. Rencana Environment Variables (`.env.example` — Fase 11)

> Tidak ada secret nyata yang disimpan di Git atau ditulis pada Fase 10.

```env
# Database (SQLite lokal untuk dev Fase 11-12; ganti ke PostgreSQL URL saat deploy Vercel)
DATABASE_URL="file:./dev.db"

# Rahasia pengikatan & utilitas server (acak >= 32 byte untuk produksi)
AUTH_SECRET="ganti-dengan-random-secret-minimal-32-karakter"

# Origin aplikasi untuk validasi CSRF Origin/Host
APP_ORIGIN="http://localhost:3000"
```

---

## 5. Matriks Risiko Backend & Mitigasi

| Risiko | Dampak | Mitigasi Teknis |
| :--- | :--- | :--- |
| **Manipulasi XP/Reward dari DevTools Client** | User mendapatkan XP atau membuka dunia tanpa memenuhi syarat | Server memeriksa kepemilikan dunia terbuka, kelengkapan test ID resmi quest, serta menghitung XP/achievement 100% dari konfigurasi server dalam `prisma.$transaction`. |
| **Duplikasi XP akibat klik ganda/jaringan lambat** | Saldo XP melonjak dua kali untuk 1 quest | Unique constraint `(userId, idempotencyKey)` di `XPTransaction` + `(userId, achievementId)` di `UserAchievement`. |
| **Perbedaan SQLite lokal vs PostgreSQL Vercel** | Error migrasi/tipe saat menuju produksi | Skema Prisma memakai tipe lintas-vendor (`String` tervalidasi Zod, `Int`, `Boolean`, `DateTime`), menghindari SQL mentah spesifik satu DB. |
| **Konten Admin merusak histori belajar user** | Data progres atau submission siswa hilang/yatim | Relasi foreign key konten ke progres menggunakan `onDelete: Restrict`; nonaktifkan konten lewat `publishStatus = "DRAFT"`. |
| **Rate-limit memori pada serverless multi-instance** | Limiter reset antar lambda container di Vercel | Abstraksi interface `RateLimiter` di `lib/server/rate-limit.ts` agar siap disambungkan ke store bersama (Redis/Upstash) saat deploy skala produksi. |
