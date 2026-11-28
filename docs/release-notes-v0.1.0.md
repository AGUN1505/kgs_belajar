# Release Notes — Platform Pembelajaran HTML & CSS (`v0.1.0` MVP)

**Tanggal Rilis Kandidat:** 28 November 2026  
**Versi:** `0.1.0`

---

## 1. Sorotan Rilis (`v0.1.0`)

Rilis perdana MVP menghadirkan pengalaman belajar HTML & CSS berbahasa Indonesia end-to-end dengan backend persisten, gamifikasi terverifikasi server, Admin CMS, serta standar keamanan dan aksesibilitas WCAG 2.1 AA.

### Pengalaman Belajar Siswa
- **Landing Page & Onboarding Jelas:** Pengenalan fitur interaktif, pratinjau dunia belajar, dan akses langsung mencoba tanpa hambatan awal.
- **Mode Tamu + Sinkronisasi Akun:** Pengunjung tamu dapat langsung mempelajari Lesson & Quest pertama secara bersih (`0 XP` di `localStorage`). Saat mendaftar (`/register`) atau masuk (`/login`), progres tamu digabungkan secara idempotent ke akun melalui `POST /api/v1/progress/merge-guest`.
- **World Map & Kurikulum Terstruktur:** 5 dunia (`HTML Village` & `CSS Workshop` aktif masing-masing 5 chapter lengkap, plus 3 dunia lanjutan pratinjau).
- **Story Lesson Interaktif:** 10 Story Lesson lengkap dengan narasi, dialog pemandu (`Aria` & `Bima`), blok konsep, contoh kode berpratinjau aman, dan latihan singkat (+10 XP per lesson selesai).
- **Coding Playground & Evaluator Otomatis:** Editor terpisah HTML (`index.html`) dan CSS (`style.css`) berbasis CodeMirror 6 (lazy-loaded hanya di `/play/[questSlug]`), Live Preview terisolasi (`<iframe sandbox="">`), penyimpanan draft otomatis & snapshot kode lulus (`<= 20.000` karakter per editor), serta 11 aturan evaluator objektif berbasis DOM, Computed CSS, dan uji responsivitas `375px` (+50 XP per quest pertama kali lolos).
- **Dashboard, Profile, & Achievements:** Pelacakan XP, progres level (5 tingkat), 6 achievement terukur, dan riwayat aktivitas siswa.

### Admin & Kurasi Konten (`/admin`)
- Panel manajemen kurikulum terlindungi RBAC (`role: ADMIN`).
- CRUD Dunia, Chapter, Story Lesson, Coding Quest, dan Test Cases Evaluator.
- Mode **Pratinjau Story Lesson** dan **Preview & Sandbox Test Quest** sebelum mempublikasikan (`DRAFT` -> `PUBLISHED`).
- Proteksi integritas data progres (`409 CONFLICT`) terhadap penghapusan chapter atau penggantian slug yang sudah dikerjakan siswa.

### Keamanan, Aksesibilitas, & Operasional Rilis
- **Autentikasi & Perlindungan API:** Password hashed `scrypt` + session token `SHA-256` di cookie HTTP-only (`SameSite=Lax`, `Secure` di HTTPS), validasi Origin/Referer CSRF, skema Zod `.strict()`, rate limiter dengan pruning memori kedaluwarsa (`login`, `register`, `quest submit/draft`, `merge-guest`, `adminMutation`), dan logger JSON ter-redaksi.
- **Keamanan Sandbox & Header HTTP:** Sanitasi ketidaksesuaian HTML/CSS (termasuk pembersihan `<script>`, `on*=`, `javascript:`, `<iframe>`/`<object>`/`<embed>`, dan breakout `</style` secara iteratif), serta header `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control`, dan `Strict-Transport-Security` (saat HTTPS).
- **Aksesibilitas WCAG 2.1 AA:** Kontras warna `>= 4.5:1` di 11 pasangan token palet, `.skip-link`, navigasi keyboard bebas-jebakan di CodeMirror (`Tab` untuk keluar), pemulihan fokus `Escape` di modal & drawer mobile, label aksesibel pada formulir admin, dan dukungan `prefers-reduced-motion: reduce`.
- **Kesiapan Operasional & Dokumentasi:** Endpoint `GET /api/v1/health`, root error boundary [app/error.tsx](file:///D:/laragon/www/kgs/kgs_web/app/error.tsx), skrip `db:backup`, `db:bootstrap-admin`, dan `smoke`, serta dokumentasi lengkap ([README.md](file:///D:/laragon/www/kgs/kgs_web/README.md), [deployment-guide.md](file:///D:/laragon/www/kgs/kgs_web/docs/deployment-guide.md), [environment-variables.md](file:///D:/laragon/www/kgs/kgs_web/docs/environment-variables.md), [admin-content-guide.md](file:///D:/laragon/www/kgs/kgs_web/docs/admin-content-guide.md)).

---

## 2. Catatan Penting & Keterbatasan Non-Blokir MVP

1. **In-Memory Rate Limiter pada Multi-Instance Serverless:** `serverRateLimiter` efektif untuk single-node VPS atau lokal; untuk deployment serverless skala besar perlu ditambah rate limiting terpusat (mis. edge firewall/Redis).
2. **Audit CLI `prisma` (`devDependencies`):** Paket runtime aplikasi memiliki `0` advisory kerentanan (`npm audit --omit=dev`). Empat advisory `high` hanya terdapat pada dependency dev CLI `prisma@^6.19.3` (`@prisma/config`), yang perbaikannya membutuhkan upgrade mayor ke Prisma 7 dan dijadwalkan pasca-rilis MVP.
3. **Nama Produk & Domain Final:** Menggunakan konfigurasi netral sementara di `data/brand.ts` hingga pemilik produk menetapkan nama merek & domain final.
