# Laporan User Acceptance Test (UAT) & Penutupan MVP — Fase 16

**Tanggal Uji:** 28 November 2026  
**Versi Kandidat Rilis:** `0.1.0` (`kgs_web`)  
**Lingkungan Uji:** Server produksi terisolasi (`next start -p 3061 -H 127.0.0.1` + `prisma/uat-verify.db` di-seed dengan `NODE_ENV=production` tanpa akun demo pengembangan) menggunakan skrip end-to-end Playwright Chromium (`desktop 1440×900` & `mobile 375×812`).

---

## 1. Checklist 12 Skenario UAT Minimum (`AI_Agent_Execution_Plan.md`)

| Kode | Skenario UAT | Hasil | Bukti Observasi Aktual |
| :---: | :--- | :---: | :--- |
| **UAT-01** | Pengunjung membuka landing page dan memahami fungsi produk. | **PASS** | Rute `/` (`1440×900`) memuat `<h1>`, ringkasan fitur, pratinjau `HTML Village`, CTA primer `Mulai Petualangan`, dan `0px` overflow ([uat-01-landing.png](file:///C:/Users/Owner/.gemini/antigravity-cli/brain/cf370fe4-077e-47bf-afbc-f64df817aa94/uat-01-landing.png)). |
| **UAT-02** | Pengguna memulai pengalaman belajar & registrasi akun baru. | **PASS** | Pendaftaran akun baru (`Budi UAT` / `uat-siswa-50384@example.invalid`) di `/register` mengarah ke `/dashboard` dengan status bersih `0 XP`, `LVL 1`. |
| **UAT-03** | Pengguna membuka dunia yang tersedia & status dunia terkunci. | **PASS** | `/worlds` menampilkan `HTML Village` terbuka dan `CSS Workshop` berstatus `Terkunci` beserta prasyarat; `/worlds/html-village` menampilkan Chapter 1 `Struktur Dokumen HTML`. |
| **UAT-04** | Pengguna membaca Story Lesson & menyelesaikan latihan. | **PASS** | `/lessons/html-struktur-dokumen` menampilkan tujuan belajar, dialog, contoh kode dalam `<iframe sandbox="">`, serta kuis `Di dalam tag <body>` yang langsung menganugerahkan `+10 XP` dan badge `Materi Selesai`. |
| **UAT-05** | Pengguna mengedit kode HTML dan CSS di Coding Playground. | **PASS** | `/play/quest-html-struktur-dokumen` memuat editor CodeMirror `index.html` (`[data-editor-lang="html"]`) dan `style.css` (`[data-editor-lang="css"]`) secara interaktif. |
| **UAT-06** | Pengguna melihat Live Preview hasil kodenya. | **PASS** | Klik `Jalankan` memperbarui `<iframe sandbox="">` sehingga menampilkan teks HTML/CSS terbaru secara terisolasi. |
| **UAT-07** | Pengguna mengirim/memeriksa quest. | **PASS** | Klik `Periksa Quest` menjalankan evaluator DOM/Computed CSS terhadap 3 test case Quest 1. |
| **UAT-08** | Pengguna menerima feedback lolos dan gagal yang sesuai. | **PASS** | Saat dikirim memakai starter code (tanpa `<p>` di `<main>`), UI menampilkan `Perlu Perbaikan` & `2/3 Test Lolos`; setelah `<p>` ditambahkan, seluruh 3/3 kriteria lolos. |
| **UAT-09** | Pengguna menyelesaikan quest dan menerima reward idempotent. | **PASS** | Dialog hasil menampilkan `+70 XP (+50 Quest +20 Bonus)` dan achievement terbuka `Langkah Pertama` (`80` total XP). Pengiriman ulang quest yang sama menampilkan `+0 XP` dan total tetap `80 XP` ([uat-02-quest-passed-reward.png](file:///C:/Users/Owner/.gemini/antigravity-cli/brain/cf370fe4-077e-47bf-afbc-f64df817aa94/uat-02-quest-passed-reward.png)). |
| **UAT-10** | Pengguna melihat progres konsisten pada Dashboard, Achievements, & Profile. | **PASS** | `/dashboard` menampilkan `80 XP`, `Lesson: 1`, `Quest: 1`, `Badge: 1`, dan rekomendasi `Chapter 2: Heading & Paragraph`; `/achievements` membuka `ach-first-step`; `/profile` menampilkan `Budi UAT` dan riwayat transaksi `>= 3` entri ([uat-03-dashboard-progress.png](file:///C:/Users/Owner/.gemini/antigravity-cli/brain/cf370fe4-077e-47bf-afbc-f64df817aa94/uat-03-dashboard-progress.png)). |
| **UAT-11** | Pengguna refresh, keluar, atau login ulang dan progres tetap tersimpan. | **PASS** | Hard reload `/dashboard`, klik `Keluar`, serta masuk ulang via `/login` mempertahankan `80 XP`, `1` badge, dan memulihkan HTML tersimpan (`Gerbang HTML Village`) dari database server di `/play/quest-html-struktur-dokumen`. |
| **UAT-12** | Pengguna dapat menyelesaikan alur end-to-end pada layar kecil (`375px`). | **PASS** | Seluruh alur pada viewport `375×812` (landing, login, drawer mobile -> World Map, lesson, tab mobile `Instruksi`/`Editor`/`Preview` di Playground, dan submit `Periksa Quest`) berjalan dengan `0px` overflow dan `0` error konsol ([uat-04-mobile-375-playground.png](file:///C:/Users/Owner/.gemini/antigravity-cli/brain/cf370fe4-077e-47bf-afbc-f64df817aa94/uat-04-mobile-375-playground.png)). |

---

## 2. Matriks Pemenuhan Acceptance Criteria PRD (`P0` & `P1`)

| Kode PRD | Ruang Lingkup | Status | Dasar Pembuktian |
| :---: | :--- | :---: | :--- |
| **FR-01 (P0)** | Landing page, navigasi desktop/mobile, CTA jelas | **Terpenuhi** | `UAT-01`, `UAT-12`, serta audit responsivitas 4 viewport (Fase 14). |
| **FR-02 (P1)** | Registrasi, login, logout, sesi aman, validasi input | **Terpenuhi** | `UAT-02`, `UAT-11`, `backend-api.test.ts` (`scrypt`, HTTP-only cookie, CSRF origin, rate-limit `429`), dan `smoke-test.mjs`. |
| **FR-03 (P0)** | Dashboard level, XP, empty state `0 XP`, rekomendasi lanjut | **Terpenuhi** | `UAT-02` (state `0 XP`) dan `UAT-10` (rekomendasi Chapter 2). |
| **FR-04 (P0)** | World map, status `locked`/`available`/`completed`, syarat buka | **Terpenuhi** | `UAT-03` dan integrasi `merge-guest` / penyelesaian dunia di `backend-api.test.ts`. |
| **FR-05 (P0)** | Story lesson terstruktur, contoh preview, kuis, update progres | **Terpenuhi** | `UAT-04` (+10 XP atomik, 10 Story Lesson aktif di `HTML Village` & `CSS Workshop`). |
| **FR-06 (P0/P1)** | Editor HTML/CSS terpisah, Live Preview terisolasi, Reset, layout mobile | **Terpenuhi** | `UAT-05`, `UAT-06`, `UAT-12`, isolasi `<iframe sandbox="">` & sanitasi `lib/sandbox.ts`. |
| **FR-07 (P1)** | Evaluasi quest berbasis DOM/Computed CSS 11 rule + hint | **Terpenuhi** | `UAT-07`, `UAT-08`, `tests/evaluator.test.ts` (7 test). |
| **FR-08 (P1)** | XP valid, anti-duplikasi reward, level & 6 achievement terukur | **Terpenuhi** | `UAT-09`, `UAT-10`, `tests/gamification-store.test.ts` (6 test), `tests/api/backend-api.test.ts`. |
| **FR-09 (P0/P1)** | Responsivitas desktop/tablet/mobile, keyboard, kontras AA, reduced motion | **Terpenuhi** | Audit WCAG 2.1 AA Fase 14 (`qa-security-a11y-report.md`), `.skip-link`, CodeMirror `Tab` bebas jebakan, serta `UAT-12`. |
| **Admin CMS (P1)** | Pengelolaan konten minimum dengan preview aman & proteksi progres | **Terpenuhi** | Verifikasi Fase 13 & Fase 14 pada `/admin`, `tests/api/admin-api.test.ts` (3 suite), dan panduan [admin-content-guide.md](file:///D:/laragon/www/kgs/kgs_web/docs/admin-content-guide.md). |

---

## 3. Daftar Perbaikan Selama QA/Deploy/UAT & Catatan Pasca-MVP

### Perbaikan Kunci yang Ditutup
- **Keamanan & Operasional:** Security headers (`SEC-01`) + HSTS HTTPS kondisional, rate limiter dengan `pruneExpired()` + kuota `merge-guest` (`SEC-02`), sanitasi CSS `</style` breakout iteratif (`SEC-03`), healthcheck `/api/v1/health`, root error boundary `app/error.tsx`, serta skrip `db:backup`, `db:bootstrap-admin`, dan `smoke-test.mjs` (`18/18` lulus).
- **Kualitas UI & Aksesibilitas:** Perbaikan truncation `BrandMark` HUD (`BUG-01`), default chapter selector Admin CMS (`BUG-02`), penambahan `.skip-link` pada `/login` & `/register`, asosiasi label seluruh kontrol formulir Admin CMS (`A11Y-01`), serta stabilisasi `vitest.config.ts` (`hookTimeout: 30_000`, `fileParallelism: false`).

### Daftar Feedback & Item Pasca-MVP (Non-Blokir / P2)
1. **Branding & Domain Final:** `data/brand.ts` masih memakai nama placeholder netral *"Belajar HTML & CSS"*; ganti saat identitas merek & domain produksi resmi ditetapkan.
2. **Eksekusi Deploy Cloud Eksternal:** Aplikasi sudah siap produksi (`README.md`, `docs/deployment-guide.md`, `docs/environment-variables.md`), sedangkan provision PostgreSQL terkelola dan deployment cloud (mis. Vercel) menunggu kredensial hosting pemilik produk.
3. **Rate Limiter Terdistribusi & Upgrade Tooling:** Ganti `serverRateLimiter` in-memory dengan Redis/Edge Firewall jika menjalankan deployment serverless multi-instance trafik tinggi, serta jadwalkan upgrade CLI dev `prisma@^6.19.3` -> Prisma v7+ di siklus pemeliharaan berikutnya (`0` advisory pada runtime `dependencies`).
4. **Pengayaan Kurikulum P2:** Pembukaan 3 dunia lanjutan pratinjau (*Layout Kingdom*, *Responsive Bay*, *Creator's Realm*), analitik belajar, dan hint adaptif masuk scope P2 pasca-MVP.

---

## 4. Keputusan Release MVP

- **Temuan Bug Blocker / Critical Terbuka:** `0`
- **Status Definisi Selesai Produk (PRD Bagian 18 & Plan Fase 16):** Seluruh kriteria P0/P1, pengujian fungsional, responsivitas, aksesibilitas, keamanan, operasional rilis, dokumentasi, dan UAT `12/12` skenario **terpenuhi**.
- **Rekomendasi Keputusan:** **`APPROVED` — MVP `v0.1.0` siap ditutup / dirilis (menunggu persetujuan akhir pemilik produk).**
